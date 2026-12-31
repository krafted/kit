import { userEvent } from 'vitest/browser'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { Demo } from './Demo'
import '../site.css'
import './demo.css'

function center(element: Element) {
  const { left, width } = element.getBoundingClientRect()
  return left + width / 2
}

it.each([320, 720])('aligns both queue edges with the toolbar at %ipx', async (width) => {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.width = width + 'px'
  const root = createRoot(host)
  try {
    for (const size of ['default', 'compact'] as const) {
      root.render(<Demo size={size}>Composer</Demo>)
      await expect.poll(() => host.querySelector('.ak-composer')?.getAttribute('data-size')).toBe(size)
      const rows = host.querySelectorAll('.queue [data-queue-item]')
      expect(rows).toHaveLength(2)
      const line = getComputedStyle(rows[1], '::before')
      expect(line.height).toBe('1px')
      expect(line.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
      const text = rows[1].querySelector('span')!.getBoundingClientRect()
      expect(parseFloat(line.left)).toBeCloseTo(text.left - rows[1].getBoundingClientRect().left)
      const action = rows[1].querySelector('.queue-delete')!.getBoundingClientRect()
      expect(parseFloat(line.right)).toBeCloseTo(rows[1].getBoundingClientRect().right - action.right)
      const more = rows[1].querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!
      expect(more.offsetWidth > 0).toBe(width === 320)
      expect(rows[1].querySelector<HTMLElement>('.queue-direct')!.offsetWidth > 0).toBe(width === 720)
      expect(text.right).toBeLessThan(action.left)
      expect(text.top + text.height / 2).toBeCloseTo(action.top + action.height / 2, 0)
      const plus = center(host.querySelector('.attachment')!)
      const model = host.querySelector('.model')!.getBoundingClientRect()
      const attachment = host.querySelector('.attachment')!.getBoundingClientRect()
      expect(model.left - attachment.right).toBe(1)
      const stop = center(host.querySelector('.ak-action')!)
      for (const row of rows) {
        expect(center(row.querySelector('[data-queue-handle]')!)).toBeCloseTo(plus)
        expect(center(row.querySelector('button[aria-label^="Delete message"] svg')!)).toBeCloseTo(stop)
      }
    }
  } finally {
    root.unmount()
    host.remove()
  }
})

it('edits a queued message from the compact actions menu', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  host.style.width = '320px'
  const root = createRoot(host)
  try {
    root.render(<Demo>Composer</Demo>)
    await expect.poll(() => host.querySelectorAll('.queue-more').length).toBe(2)
    const editor = host.querySelector<HTMLElement>('.ak-editor')!
    editor.focus()
    await userEvent.keyboard('Prior draft')
    const menu = host.querySelector('.queue-more')!
    menu.querySelector('button')!.click()
    await expect.poll(() => menu.querySelector(':popover-open')).toBeTruthy()
    menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')[1].click()
    await expect.poll(() => host.querySelector('textarea')?.value).toMatch(/changelog/i)
    expect(host.querySelector('.ak-action')).toBeNull()
    const rows = host.querySelectorAll('[data-queue-item]')
    expect(rows).toHaveLength(2)
    expect(rows[0].getAttribute('aria-current')).toBe('true')
    expect(rows[1].textContent).toMatch(/committing/)
    expect(host.querySelector('.edit-actions')?.textContent).toContain('Save')
    editor.focus()
    await userEvent.keyboard('{End} revised')
    host.querySelector<HTMLButtonElement>('.edit-actions [type=submit]')!.click()
    await expect.poll(() => host.querySelector('[data-queue-item]')?.textContent).toContain('revised')
    expect(editor.textContent).toBe('Prior draft')
    expect(host.querySelector('.ak-composer')?.getAttribute('data-working')).toBe('true')
  } finally {
    root.unmount()
    host.remove()
  }
})

it('dismisses suggestions before cancelling an edit and restores the draft', async () => {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    root.render(<Demo>Composer</Demo>)
    await expect.poll(() => host.querySelector('.ak-editor')).toBeTruthy()
    const editor = host.querySelector<HTMLElement>('.ak-editor')!
    editor.focus()
    await userEvent.keyboard('Prior draft')
    host.querySelector<HTMLButtonElement>('[aria-label="Edit message 2"]')!.click()
    await expect.poll(() => editor.textContent).toMatch(/committing/)
    editor.focus()
    await userEvent.keyboard('{End} @{Escape}')
    expect(host.querySelector('.edit-actions')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => editor.textContent).toBe('Prior draft')
    expect(host.querySelectorAll('[data-queue-item]')).toHaveLength(2)
  } finally {
    root.unmount()
    host.remove()
  }
})
