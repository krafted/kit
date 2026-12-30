import axe from 'axe-core'
import { it, expect, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import type { QuestionnaireOptions } from '../components/questionnaire/questionnaire'
type Mount = (host: HTMLElement, p: QuestionnaireOptions) => () => void
async function fixture(mount: Mount) {
  const form = document.body.appendChild(document.createElement('form'))
  const send = vi.fn()
  form.onsubmit = (e) => {
    e.preventDefault()
    send()
  }
  const save = vi.fn()
  const options = [
    { label: 'Dark', value: 'dark', description: 'Night' },
    { label: 'Light', value: 'light' },
    { label: 'Off', value: 'off', disabled: true },
  ]
  const release = mount(form, {
    questions: [
      { id: 'a', prompt: 'Theme?', options },
      { id: 'b', prompt: 'Variants?', options, multiple: true },
    ],
    onSubmit: save,
  })
  const page = () => form.querySelector<HTMLElement>('[data-q-page]:not([hidden])')!
  await expect.poll(page).toBeTruthy()
  page().focus()
  return {
    page,
    send,
    save,
    dispose() {
      release()
      form.remove()
    },
  }
}
function focusInput(page: HTMLElement) {
  const input = page.querySelector('input')!
  input.focus()
  expect(getComputedStyle(input).outlineStyle).toBe('none')
}
function hoverTest(mount: Mount) {
  it('tracks hovered answers without selecting them and skips disabled answers', async () => {
    const { page, dispose } = await fixture(mount)
    try {
      const rows = page().querySelectorAll<HTMLElement>('[data-q-row]')
      for (const row of [rows[0], rows[1]]) {
        await userEvent.hover(row)
        expect(page().style.getPropertyValue('--kit-row-y')).toBe(row.offsetTop + 'px')
        expect(row.querySelector('[aria-pressed=true]')).toBeNull()
      }
      await userEvent.hover(rows[2])
      expect(page().hasAttribute('data-row-highlight')).toBe(false)
    } finally {
      dispose()
    }
  })
}
function accessibilityTest(mount: Mount) {
  it('exposes the visible shortcut and option name together', async () => {
    const { page, dispose } = await fixture(mount)
    try {
      expect(page().querySelector('[data-answer]')?.getAttribute('aria-label')).toBe('1. Dark')
      expect((await axe.run(page())).violations.map((v) => v.id)).toEqual([])
    } finally {
      dispose()
    }
  })
}
export function questionnaireTests(mount: Mount) {
  hoverTest(mount)
  accessibilityTest(mount)
  it('flashes then advances, preserves multiple answers and skips disabled options', async () => {
    const { page, save, dispose } = await fixture(mount)
    try {
      const [first, second] = page().querySelectorAll('[data-q-row]')
      expect(second.getBoundingClientRect().top - first.getBoundingClientRect().bottom).toBeCloseTo(1)
      await userEvent.keyboard('3')
      expect(page().querySelector('[data-q-flash]')).toBeNull()
      const start = performance.now()
      page().querySelector<HTMLButtonElement>('[data-answer]')!.click()
      expect(page().querySelector('[data-q-flash]')).toBeTruthy()
      await expect.poll(() => page().dataset.qPage).toBe('b')
      expect(performance.now() - start).toBeGreaterThanOrEqual(350)
      await userEvent.keyboard('12{ArrowLeft}')
      expect(page().dataset.qPage).toBe('a')
      await userEvent.keyboard('{ArrowRight}')
      page().querySelector<HTMLButtonElement>('button[data-act=accept], [data-act=accept] button')!.click()
      expect(save).toHaveBeenCalledWith({
        a: { values: ['dark'], text: '' },
        b: { values: ['dark', 'light'], text: '' },
      })
    } finally {
      dispose()
    }
  })
  it('accepts typed numbers and Enter without submitting the surrounding composer', async () => {
    const { page, send, save, dispose } = await fixture(mount)
    try {
      focusInput(page())
      await userEvent.keyboard('123{Enter}')
      expect(page().dataset.qPage).toBe('b')
      focusInput(page())
      await userEvent.keyboard('Other{Enter}')
      expect(save).toHaveBeenCalledWith({ a: { values: [], text: '123' }, b: { values: [], text: 'Other' } })
      expect(send).not.toHaveBeenCalled()
    } finally {
      dispose()
    }
  })
}
