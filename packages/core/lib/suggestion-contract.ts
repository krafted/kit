import { it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
export const items = [
  { trigger: '@', id: 'city', label: 'City map', value: 'MAP-24', group: 'Issues' },
  { trigger: '@', id: 'brief', label: 'Project brief', value: 'Brief', group: 'Documents' },
  { trigger: '/', id: 'outline', label: '/outline', value: '/outline', group: 'Commands' },
]
export function suggestionTests(mount: (host: HTMLElement) => () => void) {
  it('cycles, filters and inserts a Markdown token in the current draft', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    const cleanup = mount(host)
    try {
      await expect.poll(() => host.querySelector('.ak-editor')).toBeTruthy()
      const editor = host.querySelector<HTMLElement>('.ak-editor')!
      editor.focus()
      await userEvent.keyboard('See @')
      expect(host.querySelectorAll('[data-suggestions] > div:not([role])')).toHaveLength(2)
      await userEvent.keyboard('{ArrowUp}')
      expect(host.querySelector('[aria-selected=true]')!.textContent).toContain('Project brief')
      await userEvent.keyboard('cty')
      expect(host.querySelectorAll('[role=option]')).toHaveLength(1)
      expect(host.querySelectorAll('[data-suggestions] > div:not([role])')).toHaveLength(0)
      expect(host.querySelector('mark')).toBeTruthy()
      await userEvent.keyboard('{Enter}')
      const token = editor.querySelector('[data-suggestion-token]')!
      expect(token.textContent).toContain('MAP-24')
      expect(textTop(token.lastChild!)).toBeCloseTo(textTop(editor.firstChild!), 0)
      expect(new FormData(host.querySelector('form')!).get('message')).toBe('See [MAP-24](kit:context/city) ')
      expect(document.activeElement).toBe(editor)
      await userEvent.keyboard('@')
      expect(host.querySelectorAll('[role=option]')).toHaveLength(1)
      expect(host.querySelector('[role=option]')!.textContent).toContain('Project brief')
      await userEvent.keyboard('{Backspace}')
      await roundTrip(editor)
      await userEvent.keyboard('/{Escape}')
      expect(host.querySelector('[data-suggestions]')?.hasAttribute('hidden')).toBe(true)
      await middle(editor)
    } finally {
      cleanup()
      host.remove()
    }
  })
}

async function roundTrip(editor: HTMLElement) {
  await userEvent.keyboard(navigator.platform.includes('Mac') ? '{Meta>}a{/Meta}' : '{Control>}a{/Control}')
  const data = new DataTransfer()
  editor.dispatchEvent(new ClipboardEvent('copy', { clipboardData: data, bubbles: true, cancelable: true }))
  expect(data.getData('text/plain')).toBe('See [MAP-24](kit:context/city) ')
  await userEvent.keyboard('{Backspace}')
  editor.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
  expect(editor.querySelectorAll('[data-suggestion-token]')).toHaveLength(1)
}

async function middle(editor: HTMLElement) {
  await userEvent.keyboard(navigator.platform.includes('Mac') ? '{Meta>}a{/Meta}' : '{Control>}a{/Control}')
  await userEvent.keyboard('Before after{ArrowLeft>5}@cty{Enter}')
  const field = editor.closest('form')!.querySelector('textarea')!
  expect(field.value).toBe('Before [MAP-24](kit:context/city) after')
  await userEvent.keyboard('{Backspace}{Backspace}')
  expect(field.value).toBe('Before after')
}

function textTop(node: Node) {
  const range = document.createRange()
  range.selectNodeContents(node)
  return range.getBoundingClientRect().top
}
