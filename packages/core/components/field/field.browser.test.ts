import { afterEach, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import axe from 'axe-core'
import { fieldClass } from './field'
const form = document.createElement('form')
function mount() {
  form.innerHTML = `<div class="${fieldClass()}">
    <label>Email<input type="email" name="email" required aria-describedby="problem"></label>
    <small id="problem" data-error>Enter a valid email.</small>
  </div>
  <div class="${fieldClass({ size: 'sm' })}">
    <label><input type="checkbox" name="updates">Updates</label>
  </div>
  <div class="${fieldClass({ size: 'lg' })}">
    <fieldset><legend>Role</legend>
    <label><input type="radio" name="role" value="viewer" checked>Viewer</label>
    <label><input type="radio" name="role" value="editor">Editor</label>
    </fieldset>
  </div>`
  document.body.append(form)
  return [...form.querySelectorAll('input')]
}
afterEach(() => form.remove())
it('defers errors to validation and accepts external validity state', async () => {
  const [email] = mount()
  const error = form.querySelector('small')!
  expect(getComputedStyle(error).display).toBe('none')
  form.requestSubmit()
  expect(document.activeElement).toBe(email)
  expect(email.validity.valueMissing).toBe(true)
  expect(getComputedStyle(error).display).not.toBe('none')
  email.value = 'user@example.com'
  expect(form.checkValidity()).toBe(true)
  expect(getComputedStyle(error).display).toBe('none')
  email.ariaInvalid = 'true'
  expect(getComputedStyle(error).display).not.toBe('none')
  email.removeAttribute('aria-invalid')
  expect((await axe.run(form)).violations.map((v) => v.id)).toEqual([])
})
it('keeps native keyboard selection, disabled exclusion and reset', async () => {
  const [email, checkbox, viewer, editor] = mount()
  email.disabled = true
  await userEvent.tab()
  expect(document.activeElement).toBe(checkbox)
  expect(getComputedStyle(checkbox).outlineWidth).toBe('2px')
  await userEvent.keyboard(' ')
  await userEvent.tab()
  expect(document.activeElement).toBe(viewer)
  await userEvent.keyboard('{ArrowRight}')
  expect(editor.checked).toBe(true)
  expect(Object.fromEntries(new FormData(form))).toEqual({ role: 'editor', updates: 'on' })
  form.reset()
  expect(Object.fromEntries(new FormData(form))).toEqual({ role: 'viewer' })
})
