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
  popupTests(mount)
  it('describes the original button, centers content and dismisses without moving focus', async () => {
    const { host, button, tip, opened, dispose } = await fixture(mount)
    try {
      expect(button.getAttribute('aria-describedby')).toBe('note ' + tip.id)
      await userEvent.tab()
      expect(opened()).toBe(true)
      expect(getComputedStyle(tip, '::backdrop').display).toBe('none')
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
  motionTests(mount)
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

function hover(button: HTMLElement) {
  button.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
}
function checkCrossfade(tip: HTMLElement) {
  const labels = tip.querySelectorAll<HTMLElement>('[data-tip-label]')
  expect(labels).toHaveLength(2)
  expect(labels[1].getAttribute('aria-hidden')).toBe('true')
  expect(labels[1].inert).toBe(true)
  const animations = tip.getAnimations({ subtree: true })
  for (const a of animations) {
    a.pause()
    a.currentTime = Number(a.effect!.getTiming().duration) / 2
  }
  const shell = tip.getBoundingClientRect()
  expect(shell.left).toBeGreaterThanOrEqual(7.9)
  expect(shell.right).toBeLessThanOrEqual(innerWidth - 7.9)
  for (const label of labels) {
    const rect = label.getBoundingClientRect()
    expect(parseFloat(getComputedStyle(label).opacity)).toBeCloseTo(0.5)
    expect(rect.left).toBeGreaterThan(shell.left)
    expect(rect.right).toBeLessThan(shell.right)
  }
  animations.forEach((a) => a.finish())
}
function motionTests(mount: Mount) {
  it('pops in at the anchor and continues from the visible width when reversing', async () => {
    const { host, button, tip, dispose } = await fixture(mount)
    const other = host.appendChild(document.createElement('div'))
    const release = mount(other)
    try {
      await expect.poll(() => other.querySelector('[data-kit-tip-trigger]')).toBeTruthy()
      const next = other.querySelector('button')!
      const wider = other.querySelector<HTMLElement>('[role=tooltip]')!
      next.style.marginLeft = '90px'
      hover(button)
      const rect = button.getBoundingClientRect()
      const start = tip.getBoundingClientRect()
      expect(Math.abs(start.bottom - rect.top)).toBeLessThan(10)
      expect(Math.abs(start.x + start.width / 2 - rect.x - rect.width / 2)).toBeLessThan(2)
      await Promise.all(tip.getAnimations().map((a) => a.finished))
      const initial = tip.getBoundingClientRect()
      wider.querySelector<HTMLElement>('[data-tip-label]')!.style.setProperty('width', '210px')
      hover(next)
      expect(tip.offsetWidth).toBe(0)
      const animation = wider.getAnimations()[0]
      animation.pause()
      animation.currentTime = 0
      expect(wider.getBoundingClientRect().width).toBeCloseTo(initial.width, 0)
      animation.currentTime = 30
      const midway = wider.getBoundingClientRect()
      expect(midway.width).toBeGreaterThan(initial.width)
      expect(midway.width).toBeLessThan(234)
      hover(button)
      expect(tip.getBoundingClientRect().x).toBeCloseTo(midway.x, 0)
      expect(tip.getBoundingClientRect().width).toBeCloseTo(midway.width, 0)
      await Promise.all(tip.getAnimations().map((a) => a.finished))
      hover(next)
      checkCrossfade(wider)
      await expect.poll(() => host.querySelector('[data-outgoing]')).toBeNull()
      hover(button)
      checkCrossfade(tip)
      await expect.poll(() => host.querySelector('[data-outgoing]')).toBeNull()
    } finally {
      release()
      dispose()
    }
  })
}

function popupTests(mount: Mount) {
  it('defers to an expanded popup until a fresh hover', async () => {
    const { button, opened, dispose } = await fixture(mount)
    try {
      hover(button)
      expect(opened()).toBe(true)
      button.setAttribute('aria-expanded', 'true')
      await expect.poll(opened).toBe(false)
      hover(button)
      expect(opened()).toBe(false)
      button.setAttribute('aria-expanded', 'false')
      button.focus()
      await new Promise(requestAnimationFrame)
      expect(opened()).toBe(false)
      button.dispatchEvent(new PointerEvent('pointerleave'))
      hover(button)
      expect(opened()).toBe(true)
    } finally {
      dispose()
    }
  })
  it('hands off to native popover targets without aria-expanded', async () => {
    const { host, button, opened, dispose } = await fixture(mount)
    const panel = host.appendChild(document.createElement('div'))
    panel.popover = 'auto'
    button.popoverTargetElement = panel
    try {
      hover(button)
      expect(opened()).toBe(true)
      panel.showPopover()
      expect(opened()).toBe(false)
      hover(button)
      expect(opened()).toBe(false)
    } finally {
      dispose()
    }
  })
}
