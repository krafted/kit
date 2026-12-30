import { it, expect, vi, afterEach } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import axe from 'axe-core'

type Options = {
  onSubmit: (event: { preventDefault: () => void }) => void
  onStop?: () => void
  addon?: string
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
    expect(getComputedStyle(root.querySelector('form')!).borderRadius).toBe('28px')
    await page.getByRole('textbox', { name: 'Prompt' }).fill('follow-up')
    await userEvent.keyboard('{Enter}')
    await page.getByRole('button', { name: 'Stop generating' }).click()
    expect(onStop).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledOnce()
    const result = await axe.run(root)
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
}
