import type { Description } from './tree'
import type { RefObject } from 'react'

function assign(ref: unknown, node: HTMLElement) {
  if (ref) (ref as RefObject<HTMLElement>).current = node
}
const initialized = new WeakSet<HTMLTextAreaElement>()
function seed(field: HTMLTextAreaElement, value: unknown) {
  if (initialized.has(field)) return
  initialized.add(field)
  if (typeof value === 'string') field.defaultValue = field.value = value
}
function update(field: HTMLTextAreaElement, value: unknown) {
  if (typeof value !== 'string' || field.value === value) return
  field.value = value
  field.dispatchEvent(new Event('input'))
}
export function syncFields(host: HTMLElement, { form, refs }: Description) {
  const field = host.querySelector('textarea')
  if (field) {
    assign(refs.get('Composer.Input'), field)
    seed(field, form.defaultValue)
    update(field, form.value)
  }
  const passage = host.querySelector<HTMLElement>('[data-selection-group] p span')
  if (passage) assign(refs.get('span'), passage)
}

export function bindEvents(host: HTMLElement, get: () => Description) {
  let clear: (() => void) | undefined
  function confirm() {
    if (clear) return
    clear = connect()
  }
  function connect() {
    const action = get().refs.get('Menu.Item')
    const button = host.querySelector('button[data-intent=destructive]')
    if (button && typeof action === 'function') return action(button)
  }
  const observer = new MutationObserver(confirm)
  observer.observe(host, { childList: true, subtree: true })
  const controller = new AbortController()
  const { signal } = controller
  function forward(name: string, event: Event) {
    const handler = get().form[name]
    if (typeof handler === 'function') handler(event)
  }
  host.addEventListener('submit', (event) => forward('onSubmit', event), { signal })
  host.addEventListener(
    'input',
    (event) => {
      if (!(event.target instanceof HTMLTextAreaElement)) return
      get().form.value = event.target.value
      forward('onChange', event)
    },
    { signal },
  )
  host.addEventListener('keydown', (event) => forward('onKeyDownCapture', event), { signal, capture: true })
  return () => {
    controller.abort()
    observer.disconnect()
    clear?.()
  }
}
