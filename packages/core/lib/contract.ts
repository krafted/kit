import { it, expect, vi, afterEach } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import axe from 'axe-core'

type Options = {
  onSubmit: (event: { preventDefault: () => void }) => void
  onStop?: () => void
  addon?: string
  disabled?: boolean
}
type Mount = (el: HTMLElement, options: Options) => () => void
export function composerTests(mount: Mount) {
  const root = document.createElement('main')
  document.body.append(root)
  let dispose: () => void
  afterEach(() => {
    dispose()
  })
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
  it('renders only the inner surface and sends by keyboard and button', async () => {
    onSubmit.mockClear()
    dispose = mount(root, { onSubmit })
    const input = page.getByRole('textbox', { name: 'Prompt' })
    await input.fill('hello')
    expect(root.getAnimations({ subtree: true })).toHaveLength(0)
    expect(getComputedStyle(root.querySelector('form')!).paddingTop).toBe('0px')
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}')
    expect(onSubmit).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledTimes(1)
    await page.getByRole('button', { name: 'Send message' }).click()
    expect(onSubmit).toHaveBeenCalledTimes(2)
  })
  it('adds the outer layer, queues on Enter and stops without submitting', async () => {
    onSubmit.mockClear()
    const onStop = vi.fn()
    dispose = mount(root, { onSubmit, onStop, addon: 'Queued' })
    await expect.element(page.getByText('Queued')).toBeVisible()
    checkGlow(root)
    expect(getComputedStyle(root.querySelector('form')!).borderRadius).toBe('28px')
    await page.getByRole('textbox', { name: 'Prompt' }).fill('follow-up')
    await userEvent.keyboard('{Enter}')
    await page.getByRole('button', { name: 'Stop generating' }).click()
    expect(onStop).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledOnce()
    const result = await axe.run(root)
    expect(result.violations.map((v) => v.id)).toEqual([])
  })

  it('keeps keyboard focus and respects disabled submission', async () => {
    onSubmit.mockClear()
    dispose = mount(root, { onSubmit, disabled: true })
    const field = page.getByRole('textbox', { name: 'Prompt' })
    await field.fill('test')
    await userEvent.keyboard('{Enter}')
    await expect.element(field).toHaveFocus()
    expect(onSubmit).not.toHaveBeenCalled()
  })
}
function checkGlow(root: HTMLElement) {
  const halo = root.querySelector('.ak-halo')!
  expect(getComputedStyle(halo).getPropertyValue('--ak-glow').trim()).toBe('#f04291')
  const [motion] = root.getAnimations({ subtree: true })
  expect(motion.effect?.getTiming()).toMatchObject({ duration: 4000, iterations: Infinity })
  checkCorners(halo.querySelector('span')!, motion)
}

// At each corner midpoint the light must stay on the rounded border.
function checkCorners(track: HTMLElement, motion: Animation) {
  const radius = parseFloat(getComputedStyle(track).borderRadius)
  motion.pause()
  for (const time of [850, 1150, 2850, 3150]) {
    motion.currentTime = time
    const position = new DOMMatrix(getComputedStyle(track, '::before').transform)
    const dx = track.clientWidth / 2 - Math.abs(position.m41) - radius
    const dy = track.clientHeight / 2 - Math.abs(position.m42) - radius
    expect(Math.abs(Math.hypot(dx, dy) - radius)).toBeLessThan(1)
  }
  motion.play()
}
