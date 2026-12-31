import { it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
export function toggleTests(mount: (host: HTMLElement) => () => void) {
  it('supports focus, Space, native form submission, reset and disabled state', async () => {
    const form = document.body.appendChild(document.createElement('form'))
    const cleanup = mount(form)
    try {
      await expect.poll(() => form.querySelector('[role=switch]')).toBeTruthy()
      const input = form.querySelector<HTMLInputElement>('[role=switch]')!
      expect(input.parentElement!.getBoundingClientRect().width).toBe(64)
      expect(input.getAttribute('aria-label')).toBe('Alerts')
      input.focus()
      expect(document.activeElement).toBe(input)
      await userEvent.keyboard(' ')
      expect(new FormData(form).get('alerts')).toBe('on')
      form.reset()
      expect(input.checked).toBe(false)
      input.disabled = true
      input.click()
      expect(input.checked).toBe(false)
    } finally {
      cleanup()
      form.remove()
    }
  })
}
