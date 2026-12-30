import { afterEach, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { confirmAction, type ConfirmOptions } from './confirm-action'
function fixture(options: ConfirmOptions) {
  const button = document.body.appendChild(document.createElement('button'))
  button.innerHTML = '<svg aria-hidden="true"></svg><span data-confirm-label>Delete</span>'
  const action = vi.fn()
  button.onclick = action
  const dispose = confirmAction(button, options)
  return {
    button,
    action,
    dispose() {
      dispose()
      button.remove()
    },
  }
}
afterEach(() => {
  vi.useRealTimers()
})
it('confirms with a second click and cancels on Escape, disable and timeout', async () => {
  const { button, action, dispose } = fixture({ confirmText: 'Are you sure?', timeout: 1000 })
  try {
    await userEvent.click(button)
    expect(button.textContent).toBe('Are you sure?')
    await userEvent.keyboard('{Escape}')
    expect(button.textContent).toBe('Delete')
    button.click()
    button.disabled = true
    await expect.poll(() => button.textContent).toBe('Delete')
    button.disabled = false
    vi.useFakeTimers()
    button.click()
    vi.advanceTimersByTime(1000)
    expect(button.textContent).toBe('Delete')
    button.click()
    expect(action).not.toHaveBeenCalled()
    button.click()
    expect(action).toHaveBeenCalledOnce()
    expect(button.querySelector('svg')).toBeTruthy()
  } finally {
    dispose()
  }
})
it('cancels early releases and fills to the threshold exactly once', () => {
  vi.useFakeTimers()
  const { button, action, dispose } = fixture({ mode: 'hold', duration: 500 })
  const key = (type: string) => button.dispatchEvent(new KeyboardEvent(type, { key: 'Enter' }))
  try {
    key('keydown')
    expect(button.dataset.holding).toBe('true')
    vi.advanceTimersByTime(499)
    key('keyup')
    vi.advanceTimersByTime(1000)
    expect(action).not.toHaveBeenCalled()
    key('keydown')
    vi.advanceTimersByTime(500)
    expect(action).toHaveBeenCalledOnce()
    expect(button.dataset.holding).toBeUndefined()
    key('keyup')
    key('keydown')
    dispose()
    vi.advanceTimersByTime(1000)
    expect(action).toHaveBeenCalledOnce()
  } finally {
    dispose()
  }
})
