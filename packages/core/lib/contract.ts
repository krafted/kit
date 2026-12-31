import { it, expect, vi, afterEach } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import axe from 'axe-core'

type Options = {
  onSubmit: (event: { preventDefault: () => void }) => void
  onStop?: () => void
  glow?: boolean
  addon?: string
  disabled?: boolean
  size?: 'compact' | 'default'
}
type Mount = (el: HTMLElement, options: Options) => () => void
export function composerTests(mount: Mount) {
  const root = document.createElement('main')
  root.style.setProperty('--accent', '#f04291')
  document.body.append(root)
  let dispose: () => void
  afterEach(() => {
    dispose()
  })
  it.each(['default', 'compact'] as const)('fades only scrollable text edges in %s size', async (size) => {
    dispose = mount(root, { onSubmit, size })
    await checkFades(root)
  })
  it('can disable the working glow without disabling Stop', async () => {
    dispose = mount(root, { onSubmit, onStop: vi.fn(), glow: false })
    await expect.element(page.getByRole('button', { name: /stop/i })).toBeEnabled()
    expect(getComputedStyle(root.querySelector('.ak-halo')!).display).toBe('none')
  })
  it('grows a compact pill with the draft and collapses when cleared', async () => {
    dispose = mount(root, { onSubmit, size: 'compact', onStop: vi.fn() })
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
    await exerciseQueue(root)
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
async function checkGlow(root: HTMLElement) {
  const light = root.querySelector<HTMLElement>('.ak-flare')!
  expect(getComputedStyle(light).getPropertyValue('--ak-glow').trim()).toBe('#f04291')
  await vi.waitFor(() => expect(light.getAnimations()).toHaveLength(1))
  const [motion] = light.getAnimations()
  expect(motion.effect?.getTiming()).toMatchObject({ duration: 4000, iterations: Infinity })
  checkSpeed(light, motion)
  return motion
}

// Sample every 10 ms, including the points where straight edges meet the arcs.
function checkSpeed(light: HTMLElement, motion: Animation) {
  const radius = parseFloat(getComputedStyle(light).borderRadius)
  const x = light.offsetWidth / 2 - radius
  const y = light.offsetHeight / 2 - radius
  const step = (4 * (x + y) + 2 * Math.PI * radius) / 400
  motion.pause()
  motion.currentTime = 0
  let prev = new DOMMatrix(getComputedStyle(light).transform)
  for (let i = 1; i <= 400; i++) {
    motion.currentTime = i * 10
    const pos = new DOMMatrix(getComputedStyle(light).transform)
    const delta = Math.hypot(pos.m41 - prev.m41, pos.m42 - prev.m42)
    expect(Math.abs(delta - step)).toBeLessThan(step * 0.02)
    const corner = Math.hypot(Math.max(0, Math.abs(pos.m41) - x), Math.max(0, Math.abs(pos.m42) - y))
    expect(Math.abs(corner - radius)).toBeLessThan(1)
    prev = pos
  }
  motion.play()
}

function checkPromptCenter(box: HTMLElement) {
  const field = box.querySelector('textarea')!
  const action = box.querySelector('.ak-action')!.getBoundingClientRect()
  const style = getComputedStyle(field)
  const line =
    field.getBoundingClientRect().top + parseFloat(style.paddingTop) + parseFloat(style.lineHeight) / 2
  expect(Math.abs(line - action.top - action.height / 2)).toBeLessThan(1)
}

async function checkPill(root: HTMLElement) {
  const field = page.getByRole('textbox', { name: 'Prompt' })
  await expect.element(field).toBeVisible()
  const box = root.querySelector<HTMLElement>('.ak-box')!
  await vi.waitFor(() => expect(box.offsetHeight).toBe(48))
  checkPromptCenter(box)
  box.style.setProperty('--ak-font-size', '16px')
  checkPromptCenter(box)
  box.style.removeProperty('--ak-font-size')
  const prompt = getComputedStyle(box.querySelector('textarea')!, '::placeholder')
  expect(prompt.whiteSpace).toBe('nowrap')
  expect(prompt.textOverflow).toBe('ellipsis')
  const motion = await checkGlow(root)
  const restingShadow = getComputedStyle(box).boxShadow
  await field.fill('One')
  expect(getComputedStyle(box).borderTopWidth).toBe('0px')
  expect(getComputedStyle(box).boxShadow).toBe(restingShadow)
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
  expect(root.querySelector('.ak-flare')!.getAnimations()[0]).toBe(motion)
}

async function checkKeyboard(root: HTMLElement, onSubmit: ReturnType<typeof vi.fn>) {
  await expect
    .poll(() => root.querySelector('textarea')?.placeholder)
    .toBe('Ask me anything. @ for context, / for commands, $ for skills.')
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

async function checkFades(root: HTMLElement) {
  const field = page.getByRole('textbox', { name: 'Prompt' })
  await field.fill('Test line\n'.repeat(32))
  const input = root.querySelector('textarea')!
  const edges = () => [input.hasAttribute('data-before'), input.hasAttribute('data-after')]
  input.scrollTop = 0
  await expect.poll(edges).toEqual([false, true])
  expect(getComputedStyle(input).maskImage).toContain('linear-gradient')
  const box = root.querySelector('.ak-box')!
  const bar = root.querySelector('.ak-bar')!
  await expect.poll(() => input.getBoundingClientRect().top - box.getBoundingClientRect().top).toBeCloseTo(1)
  await expect
    .poll(() => bar.getBoundingClientRect().top - input.getBoundingClientRect().bottom)
    .toBeCloseTo(0)
  input.scrollTop = 72
  await expect.poll(edges).toEqual([true, true])
  input.scrollTop = input.scrollHeight
  await expect.poll(edges).toEqual([true, false])
  await field.fill('Short')
  await expect.poll(edges).toEqual([false, false])
  expect(getComputedStyle(input).maskImage).toBe('none')
}

async function exerciseQueue(root: HTMLElement) {
  await expect.poll(() => root.querySelector('textarea')?.placeholder).toBe('Queue a follow-up message…')
  await expect.element(page.getByText('Queued')).toBeVisible()
  expect(root.querySelector('.ak-box.kit-glass')).toBeTruthy()
  expect(root.querySelector('.ak-composer.kit-glass,.ak-addon.kit-glass')).toBeNull()
  await checkGlow(root)
  expect(getComputedStyle(root.querySelector('form')!).borderRadius).toBe('28px')
  await page.getByRole('textbox', { name: 'Prompt' }).fill('follow-up')
  await userEvent.keyboard('{Enter}')
  await page.getByRole('button', { name: 'Stop generating' }).click()
}
