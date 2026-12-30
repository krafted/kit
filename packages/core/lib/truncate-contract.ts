import { it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'

type Mount = (host: HTMLElement, text: string) => () => void
const sample = 'Review all the release notes before publishing this update.'
export function truncateTests(mount: Mount) {
  it('fades only overflow and repeats one hidden copy across a measured gap', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.cssText = 'width:128px;--truncate-gap:36px;--truncate-speed:50'
    const release = mount(host, sample)
    try {
      await expect.poll(() => host.firstElementChild?.getAttribute('tabindex')).toBe('0')
      const root = host.firstElementChild as HTMLElement
      const track = root.firstElementChild as HTMLElement
      expect(root.style.maskImage).toContain('gradient')
      root.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
      await expect.poll(() => track.children.length).toBe(2)
      checkLoop(track)
      root.dispatchEvent(new PointerEvent('pointerleave'))
      expect(track.children.length).toBe(1)
      expect(track.getAnimations()).toHaveLength(0)
      host.style.width = '1500px'
      await expect.poll(() => root.style.maskImage).toBe('')
      expect(root.hasAttribute('tabindex')).toBe(false)
      expect(root.textContent).toBe(sample)
    } finally {
      release()
      host.remove()
    }
  })
  it('allows keyboard focus and stops on Escape', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    host.style.width = '96px'
    const release = mount(host, sample)
    try {
      await expect.poll(() => host.firstElementChild?.getAttribute('tabindex')).toBe('0')
      const root = host.firstElementChild as HTMLElement
      await userEvent.tab()
      expect(document.activeElement).toBe(root)
      expect(root.querySelector('[aria-hidden]')).toBeTruthy()
      await userEvent.keyboard('{Escape}')
      expect(root.textContent).toBe(sample)
    } finally {
      release()
      host.remove()
    }
  })
}
function checkLoop(track: HTMLElement) {
  const [original, repeat] = track.children
  expect(repeat.textContent).toBe(sample)
  expect(repeat.getAttribute('aria-hidden')).toBe('true')
  const rect = original.getBoundingClientRect()
  expect(repeat.getBoundingClientRect().left - rect.right).toBeCloseTo(36, 1)
  const effect = track.getAnimations()[0].effect!
  const timing = effect.getTiming()
  expect(timing.duration).toBeCloseTo((rect.width + 36) * 20, 0)
  expect(timing.easing).toBe('linear')
  expect(timing.iterations).toBe(Infinity)
}
