import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
type Mount = (host: HTMLElement, text: string, truncate: boolean) => () => void

async function fixture(mount: Mount, truncate = false) {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.width = '160px'
  const release = mount(host, 'Looking through the open pull requests for recent updates', truncate)
  await expect.poll(() => host.firstElementChild?.firstElementChild?.getAnimations().length).toBe(1)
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
  const animation = root.firstElementChild!.getAnimations()[0]
  const timing = animation.effect!.getTiming()
  expect(timing.easing).toBe('linear')
  expect(timing.iterations).toBe(Infinity)
  return ((root.getBoundingClientRect().width + 96) * 1000) / Number(timing.duration)
}
export function shimmerTests(mount: Mount) {
  it('starts a single sweep before the first resize notification', async () => {
    const observe = vi.spyOn(ResizeObserver.prototype, 'observe').mockImplementation(() => {})
    const host = document.body.appendChild(document.createElement('div'))
    const release = mount(host, 'Rendering…', false)
    const animations = () => host.querySelector('[data-shimmer-band]')?.getAnimations()
    try {
      await expect.poll(() => animations()?.length).toBe(1)
    } finally {
      observe.mockRestore()
      release()
      host.remove()
    }
  })
  it('keeps one constant-speed sweep after resizing and reacts to speed changes', async () => {
    const { root, host, dispose } = await fixture(mount)
    try {
      expect(velocity(root)).toBeCloseTo(120)
      checkTransforms(root)
      expect(getComputedStyle(root.firstElementChild!).maskRepeat).toBe('no-repeat')
      host.style.width = '80px'
      await expect.poll(() => velocity(root)).toBeCloseTo(120)
      root.dataset.shimmerSpeed = '180'
      await expect.poll(() => velocity(root)).toBeCloseTo(180)
      root.dataset.shimmerSpeed = '0'
      await expect.poll(() => root.firstElementChild!.getAnimations().length).toBe(0)
      expect(getComputedStyle(root.firstElementChild!).maskImage).toBe('none')
    } finally {
      dispose()
    }
  })
  it('keeps the same sweep over both copies in a running marquee', async () => {
    const { root, dispose } = await fixture(mount, true)
    try {
      const animation = root.firstElementChild!.getAnimations()[0]
      const line = root.querySelector('[data-shimmer-text]')!.firstElementChild!
      await userEvent.hover(line)
      await expect.poll(() => line.querySelector('[aria-hidden=true]')).toBeTruthy()
      expect(root.firstElementChild!.getAnimations()).toEqual([animation])
      expect(line.querySelector('[data-shimmer-running]')).toBeNull()
      expect(velocity(root)).toBeCloseTo(120)
    } finally {
      dispose()
    }
  })
}

function checkTransforms(root: HTMLElement) {
  const mask = root.firstElementChild!
  const text = mask.firstElementChild!
  const [outer, inner] = [mask, text].map((node) => {
    const animation = node.getAnimations()[0]
    return (animation.effect as KeyframeEffect)
      .getKeyframes()
      .map((frame) => new DOMMatrix(String(frame.transform)).m41)
  })
  expect(outer).toEqual(inner.reverse())
  expect(text.getBoundingClientRect().left).toBeCloseTo(root.getBoundingClientRect().left, 1)
}
