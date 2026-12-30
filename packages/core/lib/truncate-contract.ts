import { it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'

type Mount = (
  host: HTMLElement,
  text: string,
  options?: import('../components/truncate/truncate').TruncateOptions,
) => () => void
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
      expect(track.offsetWidth).toBe((track.firstElementChild as HTMLElement).offsetWidth)
      checkLoop(track)
      checkFade(root)
      root.dispatchEvent(new PointerEvent('pointerleave'))
      expect(track.children.length).toBe(1)
      expect(root.getAnimations({ subtree: true })).toHaveLength(0)
      root.scrollLeft = 4
      root.dispatchEvent(new Event('scroll'))
      expect(root.style.maskImage).toContain('4px')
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
  ellipsisTests(mount)
}
function ellipsisTests(mount: Mount) {
  it.each([undefined, 'start', 'middle', 'end'] as const)(
    'renders static ellipsis at %s and restores full text after resize',
    async (position) => {
      const host = document.body.appendChild(document.createElement('div'))
      host.style.cssText = 'font:16px monospace;width:11ch'
      const path = 'src/components/truncate.ts'
      const release = mount(host, path, { variant: 'ellipsis', position })
      try {
        const label = () => host.querySelector('[aria-hidden]') as HTMLElement
        await expect
          .poll(() => host.firstElementChild?.getAttribute('data-truncate-variant'))
          .toBe('ellipsis')
        const root = host.firstElementChild as HTMLElement
        const track = root.firstElementChild as HTMLElement
        if (position === 'middle') {
          await expect.poll(() => label()?.textContent).toMatch(/^src.+….+ts$/)
          expect(label().getBoundingClientRect().width).toBeLessThanOrEqual(root.clientWidth)
        } else {
          expect(getComputedStyle(track).textOverflow).toBe('ellipsis')
          expect(getComputedStyle(track).direction).toBe(position === 'start' ? 'rtl' : 'ltr')
          expect(track.scrollWidth).toBeGreaterThan(track.clientWidth)
        }
        expect(track.firstElementChild!.textContent).toBe(path)
        root.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
        expect(root.getAnimations({ subtree: true })).toHaveLength(0)
        expect(root.style.maskImage).toBe('')
        await checkTooltip(root, path)
        host.style.width = '50ch'
        await expect.poll(() => root.textContent).toBe(path)
        expect(label()).toBeNull()
        await expect.poll(() => root.tabIndex).toBe(-1)
        expect(document.querySelector('[data-kit-tip]:popover-open')).toBeNull()
      } finally {
        release()
        host.remove()
      }
    },
  )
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

function checkFade(root: HTMLElement) {
  const [reveal] = root.getAnimations()
  reveal.pause()
  reveal.currentTime = 120
  const style = getComputedStyle(root)
  expect(style.getPropertyValue('--kit-truncate-offset')).toBe('6px')
  expect(style.maskImage).toContain('6px')
  const width = root.firstElementChild!.firstElementChild!.getBoundingClientRect().width
  reveal.currentTime = (width - root.clientWidth + 8) * 20
  expect(style.maskImage).toContain('clamp(0px, -')
  reveal.currentTime = Number(reveal.effect!.getTiming().duration)
  expect(style.getPropertyValue('--kit-truncate-offset')).toBe('0px')
}

async function checkTooltip(root: HTMLElement, path: string) {
  await expect.poll(() => root.tabIndex).toBe(0)
  const tip = () => document.querySelector('[data-kit-tip]:popover-open')
  root.dispatchEvent(new PointerEvent('pointerover', { pointerType: 'mouse' }))
  expect(tip()?.textContent).toBe(path)
  expect(root.hasAttribute('aria-describedby')).toBe(false)
  await userEvent.keyboard('{Escape}')
  expect(tip()).toBeNull()
  await userEvent.tab()
  await expect.poll(() => tip()?.textContent).toBe(path)
}
