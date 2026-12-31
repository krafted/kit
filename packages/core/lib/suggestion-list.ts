import { highlightRow } from './row-highlight'
import { scrollEdges } from './scroll-edges'
import { filterAndSort, highlightClass, type Part } from '../components/highlight/highlight'
import { mask } from './icon-mask'
import type { Suggestion, SuggestionOptions } from '../components/suggestion-menu/suggestion-menu'

export type Query = { from: number; to: number; trigger: string; text: string }

type Row = { item: Suggestion; parts: Part[]; heading?: string }
function rows(group: readonly Suggestion[], query: Query): Row[] {
  if (query.text) return filterAndSort(group, query.text)
  return group.map((item, i) => ({
    item,
    heading: group[i - 1]?.group === item.group ? undefined : item.group,
    parts: [{ text: item.label, match: false }],
  }))
}
function element(tag: string, text = '') {
  const el = document.createElement(tag)
  el.textContent = text
  return el
}
function fallback(el: HTMLElement, item: Suggestion) {
  if (item.value.startsWith(item.trigger)) el.hidden = true
  else el.textContent = item.trigger
}
export function icon(item: Suggestion) {
  const el = element('i')
  el.ariaHidden = 'true'
  if (item.icon) el.style.mask = mask(item.icon) + ' center / contain no-repeat'
  else fallback(el, item)
  el.style.color = item.color ?? ''
  return el
}
function option(row: Row, id: string) {
  const el = element('div')
  el.id = id
  el.role = 'option'
  el.append(icon(row.item))
  el.append(labelFor(row))
  if (row.item.detail) el.append(element('small', row.item.detail))
  return el
}
function labelFor(row: Row) {
  const label = element('span')
  for (const part of row.parts)
    label.append(
      part.match ? Object.assign(element('mark', part.text), { className: highlightClass }) : part.text,
    )
  return label
}
let serial = 0
export class Suggestions {
  private entries: Row[] = []
  private active = 0
  private fade
  private current?: Query
  private options: () => SuggestionOptions
  constructor(
    private list: HTMLElement,
    private input: HTMLElement,
    options: () => SuggestionOptions,
    private pick: (item: Suggestion, query: Query) => void,
    signal: AbortSignal,
  ) {
    this.options = options
    list.id ||= 'kit-suggestions-' + ++serial
    list.role = 'listbox'
    list.dataset.suggestions = ''
    list.dataset.scrollMode = 'buttons'
    this.fade = scrollEdges(list, signal)
    const resize = new ResizeObserver(() => this.sync())
    resize.observe(list)
    signal.addEventListener('abort', () => resize.disconnect())
    list.addEventListener('mousedown', (e) => e.preventDefault(), { signal })
    list.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse') this.point(e)
      },
      { signal },
    )
    list.addEventListener(
      'click',
      (e) => {
        if (this.point(e)) this.accept()
      },
      { signal },
    )
    input.setAttribute('aria-autocomplete', 'list')
    input.setAttribute('aria-controls', list.id)
    this.hide()
  }
  private point(e: MouseEvent) {
    const row = (e.target as Element).closest('[role=option]')
    if (!row) return false
    const index = this.nodes.indexOf(row as HTMLElement)
    if (index === this.active) return true
    this.active = index
    this.sync()
    return true
  }
  private get nodes() {
    return Array.from(this.list.querySelectorAll<HTMLElement>('[role=option]'))
  }
  private sync() {
    this.fade()
    const nodes = this.nodes
    const target = nodes[this.active]
    nodes.forEach((node) => (node.ariaSelected = String(node === target)))
    highlightRow(this.list, target)
    if (target) this.input.setAttribute('aria-activedescendant', target.id)
    else this.input.removeAttribute('aria-activedescendant')
  }
  hide() {
    this.current = undefined
    this.list.hidden = true
    this.entries = []
    this.list.replaceChildren()
    this.input.removeAttribute('aria-activedescendant')
  }
  show(query: Query, items: readonly Suggestion[]) {
    this.current = query
    this.active = 0
    this.list.hidden = false
    const opts = this.options()
    this.list.ariaLabel = opts.label ?? 'Suggestions'
    this.entries = rows(items, query)
    this.render()
    this.list.scrollTop = 0
    this.sync()
  }
  private render() {
    this.list.replaceChildren()
    this.entries.forEach((row, i) => {
      if (row.heading) this.list.append(element('div', row.heading))
      this.list.append(option(row, this.list.id + '-' + i))
    })
    if (!this.entries.length && this.current) this.empty()
  }
  private empty() {
    this.list.append(element('div', this.options().emptyText ?? 'No matches'))
  }
  private move(by: number) {
    const length = this.entries.length
    if (!length) return
    this.active = (this.active + by + length) % length
    this.reveal()
  }
  private reveal() {
    const row = this.nodes[this.active]
    const top = row.offsetTop - this.list.scrollTop
    const bottom = top + row.offsetHeight - this.list.clientHeight
    if (top < 20) this.list.scrollTop += top - 20
    else if (bottom > -20) this.list.scrollTop += bottom + 20
    this.sync()
  }
  private accept() {
    const row = this.entries[this.active]
    if (row && this.current) this.pick(row.item, this.current)
  }
  private complete() {
    if (!this.current!.text || !this.entries[this.active]) return false
    this.accept()
    return true
  }
  key(key: string) {
    if (!this.current) return false
    if (key === 'Tab') return this.complete()
    return this.handle(key)
  }
  private handle(key: string) {
    const actions: Record<string, () => void> = {
      ArrowUp: () => this.move(-1),
      ArrowDown: () => this.move(1),
      Enter: () => this.accept(),
      Escape: () => this.hide(),
    }
    const action = actions[key]
    action?.()
    return !!action
  }
}
