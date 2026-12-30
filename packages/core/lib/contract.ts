import { it, expect, vi, afterEach } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import axe from 'axe-core'

type Options = {
  onSubmit: (event: { preventDefault: () => void }) => void
  onStop?: () => void
  addon?: string
  disabled?: boolean
  variant?: 'compact' | 'default'
}
type Mount = (el: HTMLElement, options: Options) => () => void
export function composerTests(mount: Mount) {
  const root = document.createElement('main')
  document.body.append(root)
  let dispose: () => void
  afterEach(() => {
    dispose()
  })
  it('grows a compact pill with the draft and collapses when cleared', async () => {
    dispose = mount(root, { onSubmit, variant: 'compact' })
    await checkPill(root)
  })
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
  it('renders only the inner surface and sends by keyboard and button', async () => {
    onSubmit.mockClear()
    dispose = mount(root, { onSubmit })
    await checkKeyboard(root, onSubmit)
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
    await checkAddon(root)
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
  const [motion] = halo.getAnimations({ subtree: true })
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

async function checkPill(root: HTMLElement) {
  const field = page.getByRole('textbox', { name: 'Prompt' })
  await expect.element(field).toBeVisible()
  const box = root.querySelector<HTMLElement>('.ak-box')!
  await vi.waitFor(() => expect(box.offsetHeight).toBe(48))
  await field.fill('One')
  expect(getComputedStyle(box).borderColor).toBe('rgb(98, 98, 98)')
  expect(getComputedStyle(root.querySelector('textarea')!).outlineStyle).toBe('none')
  await vi.waitFor(() => expect(box.offsetHeight).toBe(82))
  await field.fill('One\nTwo\nThree')
  await vi.waitFor(() => expect(box.offsetHeight).toBeGreaterThan(110))
  await field.fill('wrapped '.repeat(150))
  const input = root.querySelector('textarea')!
  await vi.waitFor(() => expect(input.offsetHeight).toBeGreaterThan(160))
  expect(input.offsetHeight).toBeLessThan(200)
  expect(input.scrollHeight).toBeGreaterThan(input.offsetHeight)
  await field.fill('')
  await vi.waitFor(() => expect(box.offsetHeight).toBe(48))
  await expect.element(field).toHaveFocus()
}

async function checkKeyboard(root: HTMLElement, onSubmit: ReturnType<typeof vi.fn>) {
  const input = page.getByRole('textbox', { name: 'Prompt' })
  await input.fill('hello')
  expect(root.querySelector('.ak-halo')!.getAnimations({ subtree: true })).toHaveLength(0)
  expect(getComputedStyle(root.querySelector('form')!).paddingTop).toBe('0px')
  await userEvent.keyboard('{Shift>}{Enter}{/Shift}')
  expect(onSubmit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}')
  expect(onSubmit).toHaveBeenCalledTimes(1)
  await page.getByRole('button', { name: 'Send message' }).click()
  expect(onSubmit).toHaveBeenCalledTimes(2)
}

async function checkAddon(root: HTMLElement) {
  const form = root.querySelector('form')!
  const slot = form.querySelector<HTMLElement>('.ak-addon')!
  expect(form.dataset.addon).toBe('open')
  expect(Math.round(parseFloat(getComputedStyle(slot).transformOrigin.split(' ')[1]))).toBe(slot.offsetHeight)
  slot.replaceChildren()
  await vi.waitFor(() => expect(form.dataset.addon).toBe('closed'))
  await vi.waitFor(() =>
    expect(form.offsetHeight).toBe(form.querySelector<HTMLElement>('.ak-box')!.offsetHeight),
  )
  slot.append('Next')
  await vi.waitFor(() => expect(form.dataset.addon).toBe('open'))
  await vi.waitFor(() => expect(getComputedStyle(slot).opacity).toBe('1'))
}
