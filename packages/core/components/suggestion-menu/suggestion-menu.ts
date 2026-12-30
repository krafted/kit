import '../../theme.css'
import type { IconNode } from 'lucide'
import { editor, syncValue } from '../../lib/suggestion-editor'
import { classes } from './suggestion-menu.gen'
import './suggestion-menu.gen.css'

export type Suggestion = {
  id: string
  trigger: string
  value: string
  label: string
  group?: string
  detail?: string
  icon?: IconNode
  color?: string
}
export type SuggestionOptions = {
  items: readonly Suggestion[]
  label?: string
  emptyText?: string
  onSelect?: (item: Suggestion) => void
  onTokenClick?: (item: Suggestion, anchor: HTMLElement) => void
}
function mount(root: HTMLElement, field: HTMLTextAreaElement, options: () => SuggestionOptions) {
  const events = new AbortController()
  const { signal } = events
  const view = editor(field, root, options, signal)
  const tab = field.getAttribute('tabindex')
  const hidden = field.getAttribute('aria-hidden')
  const sync = () => syncValue(field, view, options)
  const focus = () => {
    sync()
    view.focus()
  }
  if (document.activeElement === field) focus()
  field.tabIndex = -1
  field.ariaHidden = 'true'
  field.addEventListener('focus', focus, { signal })
  field.addEventListener('input', sync, { signal })
  field.form?.addEventListener('reset', () => queueMicrotask(sync), { signal })
  const observer = new MutationObserver(() => {
    view.dom.setAttribute('aria-placeholder', field.placeholder)
    sync()
  })
  observer.observe(field, {
    attributes: true,
    attributeFilter: ['placeholder'],
    childList: true,
    characterData: true,
    subtree: true,
  })
  return () => {
    observer.disconnect()
    events.abort()
    root.hidden = true
    root.replaceChildren()
    field.ariaHidden = hidden
    if (tab === null) field.removeAttribute('tabindex')
    else field.setAttribute('tabindex', tab)
  }
}
export function connectSuggestions(root: HTMLElement, options: () => SuggestionOptions) {
  root.classList.add(...classes.list.split(' '))
  root.hidden = true
  const form = root.closest('form')
  if (!form) return () => {}
  let field: HTMLTextAreaElement | null = null
  let release = () => {}
  function watch() {
    const next = form!.querySelector<HTMLTextAreaElement>(
      '.ak-box textarea:not([inert],:disabled,[readonly])',
    )
    if (next === field) return
    release()
    field = next
    if (field) release = mount(root, field, options)
  }
  const observer = new MutationObserver(watch)
  observer.observe(form, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled', 'readonly'],
  })
  watch()
  return () => {
    observer.disconnect()
    release()
  }
}
