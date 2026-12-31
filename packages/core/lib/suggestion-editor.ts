import { Fragment, Schema, Slice, type Node as Doc } from 'prosemirror-model'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { history, undo, redo, closeHistory } from 'prosemirror-history'
import { keymap } from 'prosemirror-keymap'
import { baseKeymap } from 'prosemirror-commands'
import { icon, Suggestions, type Query } from './suggestion-list'
import type { Suggestion, SuggestionOptions } from '../components/suggestion-menu/suggestion-menu'
import { scrollEdges } from './scroll-edges'

type Options = () => SuggestionOptions
const kinds: Record<string, string> = { '@': 'context', '/': 'command', $: 'skill' }
const escapePath = (text: string) => encodeURIComponent(text).replaceAll('(', '%28').replaceAll(')', '%29')
export function markdown(item: Suggestion) {
  const kind = kinds[item.trigger] ?? 'custom-' + escapePath(item.trigger)
  const label = item.value.replace(/[\\[\]]/g, '\\$&')
  return '[' + label + '](kit:' + kind + '/' + escapePath(item.id) + ')'
}
function token(item: Suggestion) {
  return schema.nodes.token.create({ item })
}
const schema = new Schema({
  nodes: {
    doc: { content: 'inline*', whitespace: 'pre' },
    text: { group: 'inline' },
    token: {
      inline: true,
      group: 'inline',
      atom: true,
      selectable: false,
      attrs: { item: {} },
      leafText: (node) => markdown(node.attrs.item),
      toDOM: (node) => ['span', markdown(node.attrs.item)],
    },
  },
})
function appendText(nodes: Doc[], text: string) {
  if (text) nodes.push(schema.text(text))
}
export function parseDraft(value: string, items: readonly Suggestion[]) {
  const known = new Map(items.map((item) => [markdown(item), item]))
  const nodes: Doc[] = []
  let offset = 0
  for (const match of value.matchAll(/\[(?:\\.|[^\]\\\n])*\]\(kit:[^\s()]+\)/gu)) {
    const item = known.get(match[0])
    if (!item) continue
    appendText(nodes, value.slice(offset, match.index))
    nodes.push(token(item))
    offset = match.index + match[0].length
  }
  appendText(nodes, value.slice(offset))
  return schema.node('doc', null, nodes)
}
function paste(text: string, options: Options) {
  return new Slice(parseDraft(text, options().items).content, 0, 0)
}
function tokenElement(options: SuggestionOptions) {
  if (!options.onTokenClick) return document.createElement('span')
  const button = document.createElement('button')
  button.type = 'button'
  return button
}
function nodeView(item: Suggestion, options: Options) {
  const dom = tokenElement(options())

  dom.dataset.suggestionToken = ''
  dom.setAttribute('aria-label', item.label)
  dom.style.color = item.color ?? 'var(--foreground)'
  dom.append(icon(item), document.createTextNode(item.value))
  dom.onclick = () => options().onTokenClick?.(item, dom)
  return { dom, stopEvent: () => dom instanceof HTMLButtonElement }
}
export function queryAt(state: EditorState, items: readonly Suggestion[]): Query | undefined {
  const { empty, from: to } = state.selection
  if (!empty) return
  const prefix = state.doc.textBetween(0, to, '', '\uFFFC')
  return matchQuery(prefix, to, items)
}
function available(state: EditorState, items: readonly Suggestion[], trigger: string) {
  const attached = new Set<string>()
  state.doc.forEach((node) => {
    const item: Suggestion | undefined = node.attrs.item
    if (item?.trigger === trigger) attached.add(item.id)
  })
  return items.filter((item) => item.trigger === trigger && !attached.has(item.id))
}
function matchQuery(prefix: string, to: number, items: readonly Suggestion[]) {
  const [word] = prefix.match(/\S+$/u) ?? ['']

  const item = items.find((item) => item.trigger.length > 0 && word.startsWith(item.trigger))
  if (!item) return
  const { trigger } = item
  return { trigger, from: to - word.length, to, text: word.slice(trigger.length) }
}
function attrs(field: HTMLTextAreaElement) {
  const attributes: Record<string, string> = { class: 'ak-editor', role: 'textbox', 'aria-multiline': 'true' }
  for (const attr of field.attributes) if (attr.name.startsWith('aria-')) attributes[attr.name] = attr.value
  attributes['aria-placeholder'] = field.placeholder
  return attributes
}
function write(field: HTMLTextAreaElement, value: string) {
  // Use the native setter so controlled inputs see the change through their normal input event.
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!
  setter.call(field, value)
  field.dispatchEvent(new Event('input', { bubbles: true }))
}
function submit(field: HTMLTextAreaElement) {
  field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
}
function enter(event: KeyboardEvent, view: EditorView, field: HTMLTextAreaElement) {
  if (event.key !== 'Enter') return false
  if (event.shiftKey) view.dispatch(view.state.tr.insertText('\n').scrollIntoView())
  else submit(field)
  return true
}
function insert(view: EditorView, item: Suggestion, q: Query) {
  const content = Fragment.fromArray([token(item), schema.text(' ')])
  const tr = closeHistory(view.state.tr).replaceWith(q.from, q.to, content)
  tr.setSelection(TextSelection.create(tr.doc, q.from + content.size))
  view.dispatch(tr.scrollIntoView())
  view.focus()
}
function state(value: string, options: Options) {
  return EditorState.create({
    doc: parseDraft(value, options().items),
    plugins: [history(), keymap({ 'Mod-z': undo, 'Mod-y': redo, 'Shift-Mod-z': redo }), keymap(baseKeymap)],
  })
}
function beforeInput(event: InputEvent, list: Suggestions, field: HTMLTextAreaElement) {
  if (event.inputType !== 'insertParagraph' || event.isComposing) return false
  event.preventDefault()
  return acceptOrSubmit(list, field)
}
function acceptOrSubmit(list: Suggestions, field: HTMLTextAreaElement) {
  if (!list.key('Enter')) submit(field)
  return true
}
function navigate(list: Suggestions, e: KeyboardEvent, v: EditorView, field: HTMLTextAreaElement) {
  return list.key(e.key) || enter(e, v, field)
}
function ignore(event: KeyboardEvent, view: EditorView) {
  return event.isComposing || view.composing
}
export function editor(field: HTMLTextAreaElement, root: HTMLElement, options: Options, signal: AbortSignal) {
  const view: EditorView = new EditorView((node) => field.after(node), {
    state: state(field.value, options),
    attributes: attrs(field),
    nodeViews: { token: (node) => nodeView(node.attrs.item, options) },
    clipboardTextSerializer: (slice) => slice.content.textBetween(0, slice.content.size, ''),
    clipboardTextParser: (text) => paste(text, options),
    handlePaste: (v, event) => pastePlain(v, event, options),
    handleDOMEvents: { beforeinput: (_, event) => beforeInput(event, list, field) },
    handleKeyDown(v, e) {
      if (ignore(e, v)) return false
      if (e.shiftKey) return enter(e, v, field)
      return navigate(list, e, v, field)
    },
    dispatchTransaction(tr) {
      view.updateState(view.state.apply(tr))
      if (tr.docChanged) write(field, view.state.doc.textContent)
      if (!view.composing) refresh()
    },
  })
  function refresh() {
    const items = options().items
    const query = view.hasFocus() ? queryAt(view.state, items) : undefined
    if (query) list.show(query, available(view.state, items, query.trigger))
    else list.hide()
    fade()
  }
  const list: Suggestions = new Suggestions(
    root,
    view.dom,
    options,
    (item, q) => {
      insert(view, item, q)
      options().onSelect?.(item)
    },
    signal,
  )
  listenForInsert(view, signal)
  const fade = scrollEdges(view.dom, signal)
  const resize = new ResizeObserver(fade)
  resize.observe(view.dom)
  view.dom.addEventListener('blur', () => list.hide(), { signal })
  view.dom.addEventListener('focus', refresh, { signal })
  view.dom.addEventListener('compositionend', () => queueMicrotask(refresh), { signal })
  signal.addEventListener('abort', () => {
    resize.disconnect()
    view.destroy()
  })
  return view
}
function pastePlain(view: EditorView, event: ClipboardEvent, options: Options) {
  const text = event.clipboardData?.getData('text/plain')
  if (!text) return false
  view.dispatch(view.state.tr.replaceSelection(paste(text, options)).scrollIntoView())
  return true
}
export function syncValue(field: HTMLTextAreaElement, view: EditorView, options: Options) {
  if (view.isDestroyed || field.value === view.state.doc.textContent) return
  const next = state(field.value, options)
  view.updateState(next.apply(next.tr.setSelection(TextSelection.atEnd(next.doc))))
  view.dispatch(view.state.tr)
}

function listenForInsert(view: EditorView, signal: AbortSignal) {
  view.dom.dataset.scrollMode = 'buttons'
  view.dom.addEventListener(
    'kit-insert',
    (event) => {
      view.dispatch(view.state.tr.insertText((event as CustomEvent<string>).detail).scrollIntoView())
    },
    { signal },
  )
}
