import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import './composer'

it('does not submit again when a stop listener synchronously clears working', async () => {
  const root = document.createElement('kit-composer')
  root.innerHTML = `<kit-composer-box>
    <kit-composer-input></kit-composer-input>
    <kit-composer-toolbar><kit-composer-action></kit-composer-action></kit-composer-toolbar>
  </kit-composer-box>`
  const send = vi.fn((event: Event) => {
    event.preventDefault()
    root.working = true
  })
  root.addEventListener('submit', send)
  root.addEventListener('stop', () => {
    root.working = false
  })
  document.body.append(root)
  try {
    await root.updateComplete
    const button = root.querySelector('button')!
    await userEvent.click(button)
    await expect.poll(() => button.type).toBe('button')
    await userEvent.click(button)
    await expect.poll(() => button.type).toBe('submit')
    expect(send).toHaveBeenCalledOnce()
  } finally {
    root.remove()
  }
})
