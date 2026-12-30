import './queue'
import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
it('keeps slotted messages and emits reorder details from a Lit queue', async () => {
  const root = document.createElement('kit-queue')
  root.innerHTML =
    '<kit-queue-item label="Move notes">Notes<kit-queue-attachment name="notes.md"></kit-queue-attachment></kit-queue-item><kit-queue-item label="Move screenshot">Screenshot</kit-queue-item>'
  const move = vi.fn()
  root.addEventListener('reorder', move)
  document.body.append(root)
  try {
    await root.updateComplete
    await expect.poll(() => root.querySelector('img')?.naturalWidth).toBeGreaterThan(0)
    const handles = root.querySelectorAll('button')
    expect(handles).toHaveLength(2)
    expect(handles[0].ariaLabel).toBe('Move notes')
    handles[0].focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(move.mock.calls[0][0].detail).toEqual({ from: 0, to: 1 })
  } finally {
    root.remove()
  }
})
