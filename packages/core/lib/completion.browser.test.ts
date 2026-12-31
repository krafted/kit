import { afterEach, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { connectCompletion } from './completion'

let cleanup: () => void
function setup() {
  const form = document.body.appendChild(document.createElement('form'))
  form.innerHTML =
    '<div class="ak-box"><span class="ak-completion"><span></span><kbd>Tab</kbd></span><textarea name="message"></textarea></div><input>'
  const field = form.querySelector('textarea')!
  const release = connectCompletion(form)
  cleanup = () => {
    release()
    form.remove()
  }
  return { form, field }
}
afterEach(() => cleanup())

it('accepts only at the end and preserves native form values', async () => {
  const { form, field } = setup()
  field.value = 'Rev'
  form.dataset.suggestion = 'iew the report'
  field.focus()
  field.setSelectionRange(1, 1)
  await expect.poll(() => form.querySelector('[data-visible] kbd')).toBeNull()
  await userEvent.keyboard('{End}')
  await expect.poll(() => form.querySelector('[data-visible] kbd')?.textContent).toBe('Tab')
  field.blur()
  await expect.poll(() => form.querySelector('[data-visible]')?.textContent).toContain('iew the report')
  field.focus()
  await userEvent.keyboard('{Tab}')
  expect(new FormData(form).get('message')).toBe('Review the report')
  expect(document.activeElement).toBe(field)
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(form.querySelector('input'))
  expect(field.value).toBe('Review the report')
})
it('keeps shortcuts and other fields untouched when type-to-focus is enabled', async () => {
  const { form, field } = setup()
  await userEvent.keyboard('x')
  expect(field.value).toBe('')
  form.dataset.typeToFocus = 'true'
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }))
  expect(document.activeElement).not.toBe(field)
  await userEvent.keyboard('Hello')
  expect(field.value).toBe('Hello')
  const other = form.querySelector('input')!
  other.focus()
  await userEvent.keyboard('world')
  expect(other.value).toBe('world')
  expect(field.value).toBe('Hello')
})
it('keeps Tab navigation when disabled, composing or showing a menu', () => {
  const { form, field } = setup()
  form.dataset.suggestion = 'draft'
  field.focus()
  const tab = (init: KeyboardEventInit) =>
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, ...init }),
    )
  expect(tab({ shiftKey: true })).toBe(true)
  expect(tab({ isComposing: true })).toBe(true)
  form.appendChild(document.createElement('div')).dataset.suggestions = ''
  expect(tab({})).toBe(true)
  field.disabled = true
  expect(tab({})).toBe(true)
  expect(field.value).toBe('')
})
