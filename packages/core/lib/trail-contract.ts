import { finger } from './drag-contract'
import { it, expect, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
type Mount = (host: HTMLElement, values: string[], select: (value: string) => void) => () => void
const values = Array.from({ length: 20 }, (_, i) => String(i))
function fixture(mount: Mount) {
  const frame = document.body.appendChild(document.createElement('div'))
  frame.style.cssText = 'position:relative;width:350px;height:300px;--trail-limit:128px'
  const chat = frame.appendChild(document.createElement('div'))
  chat.id = 'history'
  chat.style.cssText = 'height:150px;overflow:auto'
  for (const value of values) {
    const turn = chat.appendChild(document.createElement('div'))
    turn.dataset.turnId = value
    turn.style.height = value === '0' ? '50px' : '100px'
  }
  const select = vi.fn()
  const unmount = mount(frame.appendChild(document.createElement('div')), values, select)
  function dispose() {
    unmount()
    frame.remove()
  }
  return { frame, chat, select, dispose }
}
async function ready(frame: HTMLElement) {
  await expect.poll(() => frame.querySelector('[aria-current]')?.getAttribute('data-value')).toBe('0')
  return frame.querySelector<HTMLElement>('nav, [role=navigation]')!
}
export function trailTests(mount: Mount) {
  swipeTests(mount)
  motionTest(mount)
  it('scales marks and follows the leading visible turn in each direction', async () => {
    const { frame, chat, dispose } = fixture(mount)
    try {
      const nav = await ready(frame)
      const current = () => nav.querySelector('[aria-current]')?.getAttribute('data-value')
      await userEvent.hover(chat)
      const [first, second] = nav.querySelectorAll('button')
      expect(second.offsetTop - first.offsetTop).toBe(10)
      expect(getComputedStyle(first, '::before').width).toBe('8px')
      expect(getComputedStyle(second, '::before').width).toBe('16px')
      checkTrailColors(nav, first, second)
      expect(getComputedStyle(first, '::before').boxShadow).toBe('none')
      expect(nav.hasAttribute('data-after')).toBe(true)
      chat.scrollTop = 150
      await expect.poll(current).toBe('3')
      chat.scrollTop = 149
      await expect.poll(current).toBe('1')
      chat.scrollTop = chat.scrollHeight
      await expect.poll(current).toBe('19')
      await expect.poll(() => nav.hasAttribute('data-after')).toBe(false)
      expect(nav.hasAttribute('data-before')).toBe(true)
      nav.scrollTop = 0
      await expect.poll(() => nav.hasAttribute('data-before')).toBe(false)
      expect(current()).toBe('19')
      expect(chat.scrollTop).toBe(chat.scrollHeight - chat.clientHeight)
    } finally {
      dispose()
    }
  })
  it('reveals the latest turn on initial mount and keeps small marks readable', async () => {
    const { frame, chat, dispose } = fixture(mount)
    try {
      chat.scrollTop = chat.scrollHeight
      const nav = () => frame.querySelector<HTMLElement>('nav, [role=navigation]')!
      await expect.poll(() => nav()?.querySelector('[aria-current]')?.getAttribute('data-value')).toBe('19')
      expect(nav().scrollTop).toBe(nav().scrollHeight - nav().clientHeight)
      const last = nav().querySelectorAll('button')[19]
      last.dataset.size = '1'
      await expect.poll(() => getComputedStyle(last, '::before').width).toBe('7px')
    } finally {
      dispose()
    }
  })
  interactionTests(mount)
}
function interactionTests(mount: Mount) {
  it('keeps the trail still during a jump and resumes tracking on wheel input', async () => {
    const { frame, chat, dispose } = fixture(mount)
    try {
      const nav = await ready(frame)
      const current = () => nav.querySelector('[aria-current]')?.getAttribute('data-value')
      nav.scrollTop = 40
      const mark = nav.querySelectorAll('button')[11]
      mark.click()
      chat.scrollTop = 250
      chat.dispatchEvent(new Event('scroll'))
      expect(current()).toBe('11')
      expect(nav.scrollTop).toBe(40)
      chat.dispatchEvent(new WheelEvent('wheel'))
      chat.scrollTop = 190
      chat.dispatchEvent(new Event('scroll'))
      expect(current()).toBe('2')
    } finally {
      dispose()
    }
  })
  it('opens a preview, skips disabled turns and selects by value', async () => {
    const { frame, select, dispose } = fixture(mount)
    try {
      const nav = await ready(frame)
      const buttons = nav.querySelectorAll('button')
      await userEvent.hover(buttons[1])
      expect(buttons[1].querySelector(':popover-open')?.textContent).toBe('Preview 1')
      await userEvent.keyboard('{Escape}')
      expect(nav.querySelector(':popover-open')).toBeNull()
      await userEvent.click(buttons[1])
      expect(select).toHaveBeenCalledWith('1')
      buttons[2].disabled = true
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toBe(buttons[3])
      await userEvent.keyboard('{End}{Enter}')
      expect(select).toHaveBeenLastCalledWith('19')
      await userEvent.keyboard('{Home}')
      expect(document.activeElement).toBe(buttons[0])
    } finally {
      dispose()
    }
  })
}

function checkTrailColors(nav: HTMLElement, first: HTMLElement, second: HTMLElement) {
  nav.style.colorScheme = 'light'
  expect(getComputedStyle(first, '::before').backgroundColor).toBe('rgb(80, 80, 80)')
  expect(getComputedStyle(second, '::before').backgroundColor).toBe('rgb(188, 188, 188)')
  nav.style.colorScheme = 'dark'
  expect(getComputedStyle(first, '::before').backgroundColor).toBe('rgb(184, 184, 184)')
  expect(getComputedStyle(second, '::before').backgroundColor).toBe('rgb(68, 68, 68)')
}

function swipeTests(mount: Mount) {
  it('previews turns on swipe-in without selecting or intercepting direct scrolling', async () => {
    const { frame, chat, select, dispose } = fixture(mount)
    try {
      const nav = await ready(frame)
      const marks = nav.querySelectorAll('button')
      const opened = () => nav.querySelector(':popover-open')?.textContent
      // Move the browser's mouse off the trail before simulating a separate touch.
      await userEvent.hover(chat)
      await expect.poll(opened).toBeUndefined()
      const direct = finger(marks[4])
      direct('start', marks[4])
      expect(direct('move', marks[5])).toBe(false)
      await new Promise(requestAnimationFrame)
      expect(opened()).toBeUndefined()
      direct('end', marks[5])
      const swipe = finger(chat)
      swipe('start', chat)
      expect(swipe('move', marks[4])).toBe(false)
      await expect.poll(opened).toBe('Preview 4')
      swipe('move', marks[0])
      await expect.poll(opened).toBe('Preview 0')
      swipe('end', marks[0])
      expect(opened()).toBeUndefined()
      expect(select).not.toHaveBeenCalled()
      marks[4].click()
      expect(select).toHaveBeenCalledExactlyOnceWith('4')
    } finally {
      dispose()
    }
  })
}

function motionTest(mount: Mount) {
  it('crossfades previews between nearby marks and removes the previous content', async () => {
    const { frame, chat, dispose } = fixture(mount)
    try {
      const nav = await ready(frame)
      await userEvent.hover(chat)
      const marks = nav.querySelectorAll('button')
      const hover = (i: number) =>
        marks[i].dispatchEvent(
          new PointerEvent('pointerover', {
            pointerType: 'mouse',
            bubbles: true,
            clientY: marks[i].getBoundingClientRect().top + 4,
            clientX: marks[i].getBoundingClientRect().left + 12,
          }),
        )
      hover(4)
      hover(6)
      const preview = marks[6].querySelector<HTMLElement>(':popover-open')!
      const old = preview.querySelector<HTMLElement>('[data-outgoing]')!
      expect(old.textContent).toBe('Preview 4')
      expect(old.inert).toBe(true)
      expect(old.getAnimations()).toHaveLength(1)
      expect(
        preview.querySelector('[data-preview-label]:not([data-outgoing])')?.getAnimations(),
      ).toHaveLength(1)
      await expect.poll(() => preview.textContent).toBe('Preview 6')
    } finally {
      dispose()
    }
  })
}
