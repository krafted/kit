import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { contextEvents, contextLabel, contextRing } from './context'
import '../components/composer/composer.css'
const usage = {
  segments: [
    { label: 'Messages', tokens: 50 },
    { label: 'Files', tokens: 39 },
  ],
  capacity: 100,
  totalTokens: 1234,
}
it('compares the full usage against the configured threshold', () => {
  expect(contextLabel(usage)).toContain('89%')
  expect(contextRing(usage)).not.toContain('--context-warning')
  expect(contextRing({ ...usage, warningAt: 0.89 })).toContain('--context-warning')
  expect(contextRing({ ...usage, capacity: 90 })).toContain('--context-warning')
})
it('opens a glass breakdown and links focus to the corresponding segment', async () => {
  const form = document.body.appendChild(document.createElement('form'))
  const button = form.appendChild(document.createElement('button'))
  button.type = 'button'
  button.dataset.contextUsage = JSON.stringify(usage)
  const stop = contextEvents(form)
  try {
    button.click()
    const panel = form.querySelector('.kit-glass:popover-open')!
    expect(panel.textContent).toContain('89% full')
    const rows = panel.querySelectorAll<HTMLElement>('div[data-part]')
    const divider = panel.querySelector('footer')!.getBoundingClientRect()
    const bar = panel.querySelector('.ak-budget')!.getBoundingClientRect()
    expect(divider.left).toBe(bar.left)
    expect(divider.right).toBe(bar.right)
    for (const value of panel.querySelectorAll('div > span:last-child')) {
      expect(getComputedStyle(value).fontVariantNumeric).toBe('tabular-nums')
    }
    rows[1].focus()
    expect(panel.querySelector('.ak-budget i[data-muted]')?.getAttribute('data-part')).toBe('0')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => form.querySelector(':popover-open')).toBeNull()
    expect(button.ariaExpanded).toBe('false')
  } finally {
    stop()
    form.remove()
  }
})
