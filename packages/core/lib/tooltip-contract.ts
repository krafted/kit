import { it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import axe from 'axe-core'
type Mount = (host: HTMLElement) => () => void
async function fixture(mount: Mount) {
  const host = document.body.appendChild(document.createElement('main'))
  host.style.padding = '60px'
  const note = host.appendChild(document.createElement('span'))
  note.id = 'note'
  note.textContent = 'Existing description'
  const div = host.appendChild(document.createElement('div'))
  const release = mount(div)
  await expect.poll(() => div.querySelector('[data-kit-tip-trigger]')).toBeTruthy()
  const button = div.querySelector('button')!
  const tip = div.querySelector<HTMLElement>('[role=tooltip]')!
  const opened = () => tip.matches(':popover-open')
  return {
    host,
    button,
    tip,
    opened,
    dispose() {
      release()
      host.remove()
    },
  }
}
function touch(target: HTMLElement, type: string) {
  const rect = target.getBoundingClientRect()
  const event = new Event('touch' + type, { bubbles: true, cancelable: true })
  Object.assign(event, { touches: [{ clientX: rect.x + 4, clientY: rect.y + 4 }] })
  target.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(false)
}
export function tooltipTests(mount: Mount) {
  it('describes the original button, centers content and dismisses without moving focus', async () => {
    const { host, button, tip, opened, dispose } = await fixture(mount)
    try {
      expect(button.getAttribute('aria-describedby')).toBe('note ' + tip.id)
      await userEvent.tab()
      expect(opened()).toBe(true)
      expect(getComputedStyle(tip).pointerEvents).toBe('none')
      expect(getComputedStyle(tip).textAlign).toBe('center')
      expect(tip.querySelector('strong')?.textContent).toBe('changes')
      await Promise.all(tip.getAnimations().map((animation) => animation.finished))
      expect((await axe.run(host)).violations.map((v) => v.id)).toEqual([])
      await userEvent.keyboard('{Escape}')
      expect(opened()).toBe(false)
      expect(document.activeElement).toBe(button)
    } finally {
      dispose()
    }
  })
  pointerTests(mount)
}
function pointerTests(mount: Mount) {
  it('allows hover without enabling a disabled trigger', async () => {
    const { host, button, opened, dispose } = await fixture(mount)
    try {
      button.disabled = true
      await userEvent.hover(button)
      expect(opened()).toBe(true)
      button.focus()
      expect(document.activeElement).not.toBe(button)
      await userEvent.hover(host)
      await userEvent.keyboard('{Escape}')
      expect(opened()).toBe(false)
    } finally {
      dispose()
    }
  })
  it('only reveals on swipe-in and leaves taps and scrolling alone', async () => {
    const { host, button, opened, dispose } = await fixture(mount)
    try {
      touch(button, 'start')
      touch(button, 'move')
      await new Promise(requestAnimationFrame)
      expect(opened()).toBe(false)
      touch(button, 'end')
      touch(host, 'start')
      touch(button, 'move')
      await expect.poll(opened).toBe(true)
      touch(host, 'cancel')
      expect(opened()).toBe(false)
    } finally {
      dispose()
    }
  })
}
