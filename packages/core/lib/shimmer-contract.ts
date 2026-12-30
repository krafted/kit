import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
type Mount = (host: HTMLElement, text: string, truncate: boolean) => () => void

async function fixture(mount: Mount, truncate = false) {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.width = '160px'
  const release = mount(host, 'Looking through the open pull requests for recent updates', truncate)
  await expect.poll(() => host.firstElementChild?.getAnimations().length).toBe(1)
  const root = host.firstElementChild as HTMLElement
  return {
    root,
    host,
    dispose() {
      release()
      host.remove()
    },
  }
}
function velocity(root: HTMLElement) {
  const animation = root.getAnimations()[0]
  const timing = animation.effect!.getTiming()
  expect(timing.easing).toBe('linear')
  expect(timing.iterations).toBe(Infinity)
  return ((root.getBoundingClientRect().width + 96) * 1000) / Number(timing.duration)
}
export function shimmerTests(mount: Mount) {
  it('keeps one constant-speed sweep after resizing and reacts to speed changes', async () => {
    const { root, host, dispose } = await fixture(mount)
    try {
      expect(velocity(root)).toBeCloseTo(120)
      expect(getComputedStyle(root).maskRepeat).toBe('no-repeat')
      host.style.width = '80px'
      await expect.poll(() => velocity(root)).toBeCloseTo(120)
      root.dataset.shimmerSpeed = '180'
      await expect.poll(() => velocity(root)).toBeCloseTo(180)
      root.dataset.shimmerSpeed = '0'
      await expect.poll(() => root.getAnimations().length).toBe(0)
      expect(getComputedStyle(root).maskImage).toBe('none')
    } finally {
      dispose()
    }
  })
  it('keeps the same sweep over both copies in a running marquee', async () => {
    const { root, dispose } = await fixture(mount, true)
    try {
      const animation = root.getAnimations()[0]
      const line = root.firstElementChild!
      await userEvent.hover(line)
      await expect.poll(() => line.querySelector('[aria-hidden=true]')).toBeTruthy()
      expect(root.getAnimations()).toEqual([animation])
      expect(line.querySelector('[data-shimmer-running]')).toBeNull()
      expect(velocity(root)).toBeCloseTo(120)
    } finally {
      dispose()
    }
  })
}
