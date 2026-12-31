import '../../theme.css'
import { touchList } from '../../lib/touch-drag'
import { ArrowLeft, ChevronRight, Search } from 'lucide'
import { mask } from '../../lib/icon-mask'
import { filterAndSort, type Part } from '../highlight/highlight'
export { type Part } from '../highlight/highlight'
import { highlightRow } from '../../lib/row-highlight'
import { scrollEdges } from '../../lib/scroll-edges'
import { connectGlass, glassClass } from '../glass/glass'
import { classes } from './command.gen'
import './command.gen.css'
export { classes }
const commandIcons = { back: mask(ArrowLeft), next: mask(ChevronRight), search: mask(Search) }
function applyIcons(root: HTMLElement) {
  for (const [key, value] of Object.entries(commandIcons))
    root.style.setProperty('--kit-command-' + key, value)
}

export type CommandSearch = (query: string, signal: AbortSignal) => Promise<readonly CommandItem[]>
export type CommandItem = {
  id: string
  label: string
  group?: string
  badge?: string | number
  detail?: string
  shortcut?: readonly string[]
  intent?: 'destructive' | 'default'
  disabled?: boolean
  children?: readonly CommandItem[]
  search?: CommandSearch
  placeholder?: string
  onSelect?: () => void
}
export type CommandOptions = {
  items: readonly CommandItem[]
  label?: string
  placeholder?: string
  search?: CommandSearch
  onSelect?: (item: CommandItem) => void
  onDismiss?: () => void
  emptyText?: string
  errorText?: string
  backLabel?: string
}

export type Row = { item: CommandItem; heading?: string; parts: Part[] }
export type CommandView = {
  rows: Row[]
  parent?: CommandItem
  loading: boolean
  message: string
}
function branch(item: CommandItem) {
  return !!(item.children || item.search)
}
export function rowProps(item: CommandItem, index: number) {
  return {
    'data-command-index': index,
    'aria-disabled': Boolean(item.disabled),
    'data-danger': item.intent === 'destructive' ? '' : undefined,
    'data-submenu': branch(item) ? '' : undefined,
  }
}
function plain(item: CommandItem, heading?: string): Row {
  return { item, heading, parts: [{ text: item.label, match: false }] }
}
function grouped(items: readonly CommandItem[]) {
  return items.map((item, i) => plain(item, items[i - 1]?.group === item.group ? undefined : item.group))
}
function flatten(items: readonly CommandItem[]): CommandItem[] {
  return items.flatMap((item) =>
    item.children && !item.disabled ? [item, ...flatten(item.children)] : [item],
  )
}
export function rank(
  items: readonly CommandItem[],
  query: string,
  remote: readonly CommandItem[] = [],
): Row[] {
  const candidates = new Map<string, CommandItem>()
  const source = searchItems(query, items)
  source.concat(remote).forEach((item) => candidates.set(item.id, item))
  const all = [...candidates.values()]
  return query ? matches(all, query, remote) : grouped(all)
}
function searchItems(query: string, items: readonly CommandItem[]) {
  return query ? flatten(items) : items
}
function matches(items: CommandItem[], query: string, remote: readonly CommandItem[]) {
  const rows = filterAndSort(items, query)
  const found = new Set(rows.map((row) => row.item.id))
  return rows.concat(remote.filter((item) => !found.has(item.id)).map((item) => plain(item)))
}
function requestFor(term: string, parent: CommandItem | undefined, search?: CommandSearch) {
  return term || parent ? search : undefined
}
function pageOptions(parent: CommandItem | undefined, options: CommandOptions) {
  if (!parent) return options
  return { items: parent.children ?? [], search: parent.search }
}
function runAction(item: CommandItem, options: CommandOptions) {
  item.onSelect?.()
  options.onSelect?.(item)
}
function message(options: CommandOptions) {
  return options.emptyText ?? 'No results found.'
}
function composing(event: KeyboardEvent) {
  return event.isComposing || event.defaultPrevented
}
type Frame = { parent?: CommandItem; query: string; selected?: string }
let serial = 0
export class CommandModel {
  private stack: Frame[] = [{ query: '' }]
  private request?: AbortController
  private active = -1
  private input?: HTMLInputElement
  private list?: HTMLElement
  private notify = () => {}
  private options: CommandOptions
  view: CommandView
  constructor(options: CommandOptions) {
    this.options = options
    this.view = { rows: grouped(options.items), loading: false, message: '' }
  }
  get frame() {
    return this.stack[this.stack.length - 1]
  }
  configure(options: CommandOptions) {
    const changed = this.options.items !== options.items || this.options.search !== options.search
    this.options = options
    if (!changed) return
    this.stack = [{ query: this.frame.query }]
    this.load()
  }
  connect(root: HTMLElement, notify: () => void) {
    const events = new AbortController()
    const { signal } = events
    const field = (this.input = root.querySelector('input')!)
    const list = (this.list = root.querySelector<HTMLElement>('[data-command-list]')!)
    list.id = 'kit-commands-' + ++serial
    field.setAttribute('aria-controls', list.id)
    field.addEventListener('input', () => this.search(field.value), { signal })
    field.addEventListener('keydown', (e) => this.key(e), { signal })
    root.addEventListener('click', (e) => this.click(e), { signal })
    this.bindPointer(list, signal)
    const releaseGlass = connectGlass(root)
    const fade = scrollEdges(list, signal)
    const resize = new ResizeObserver(() => {
      fade()
      highlightRow(list, list.querySelector<HTMLElement>('[aria-selected=true]') ?? undefined)
    })
    resize.observe(list)
    let pending = 0
    const sync = () => {
      cancelAnimationFrame(pending)
      this.sync()
      fade()
    }
    applyIcons(root)
    // A changed query can leave every option node intact.
    this.notify = () => {
      notify()
      cancelAnimationFrame(pending)
      pending = requestAnimationFrame(sync)
    }
    const observer = new MutationObserver(sync)
    observer.observe(list, { childList: true, subtree: true, characterData: true })
    this.load()
    sync()
    return () => {
      cancelAnimationFrame(pending)
      events.abort()
      releaseGlass()
      resize.disconnect()
      observer.disconnect()
      this.request?.abort()
      this.notify = () => {}
    }
  }
  private search(query: string) {
    if (query === this.frame.query) return
    this.frame.query = query
    this.frame.selected = undefined
    this.load()
  }
  private load() {
    this.request?.abort()
    const { parent, query } = this.frame
    const { items, search } = pageOptions(parent, this.options)
    const term = query.trim()
    const request = requestFor(term, parent, search)
    this.update(rank(items, term), Boolean(request))
    if (request) this.fetch(request, items, term)
  }
  private failure() {
    return this.options.errorText ?? 'Search failed. Try again.'
  }
  private async results(
    search: CommandSearch,
    items: readonly CommandItem[],
    term: string,
    signal: AbortSignal,
  ) {
    try {
      return { rows: rank(items, term, await search(term, signal)), error: undefined }
    } catch {
      return { rows: rank(items, term), error: this.failure() }
    }
  }
  private async fetch(search: CommandSearch, items: readonly CommandItem[], term: string) {
    const controller = (this.request = new AbortController())
    const { rows, error } = await this.results(search, items, term, controller.signal)
    if (!controller.signal.aborted) this.update(rows, false, error)
  }
  private update(rows: Row[], loading: boolean, error?: string) {
    const message = error ?? this.status(rows, loading)
    this.view = { rows, loading, parent: this.frame.parent, message }
    this.active = selectedIndex(rows, this.frame.selected)
    this.notify()
    if (this.list) {
      highlightRow(this.list)
      this.list.scrollTop = 0
    }
  }
  private status(rows: Row[], loading: boolean) {
    if (rows.length || loading) return ''
    return message(this.options)
  }
  private sync() {
    const list = this.list!
    const rows = list.querySelectorAll<HTMLElement>('[data-command-index]')
    rows.forEach((node, index) => {
      node.id = list.id + '-' + index
      node.setAttribute('aria-selected', String(index === this.active))
    })
    const active = rows[this.active]
    highlightRow(list, active)
    if (!active) return this.input!.removeAttribute('aria-activedescendant')
    this.input!.setAttribute('aria-activedescendant', active.id)
    reveal(list, active)
  }
  private move(index: number, scroll: boolean) {
    if (index === this.active) return
    this.active = index
    this.frame.selected = this.view.rows[index].item.id
    if (scroll) this.sync()
    else this.syncPointer()
  }
  private syncPointer() {
    const list = this.list!
    const active = list.querySelector<HTMLElement>('[data-command-index="' + this.active + '"]')!
    list.querySelector('[aria-selected=true]')?.setAttribute('aria-selected', 'false')
    active.setAttribute('aria-selected', 'true')
    highlightRow(list, active)
    this.input!.setAttribute('aria-activedescendant', active.id)
  }
  private bindPointer(list: HTMLElement, signal: AbortSignal) {
    // Paint the pressed row immediately, even while a swipe can still scroll natively.
    list.addEventListener('pointerdown', (e) => this.pointIndex(eventIndex(e)), { signal })
    list.addEventListener('pointermove', (e) => this.point(e), { signal })
    list.addEventListener('mousedown', (e) => e.preventDefault(), { signal })
    touchList(list, signal, '[data-command-index]', (row) =>
      this.pointIndex(Number(row.dataset.commandIndex)),
    )
  }
  private point(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    this.pointIndex(eventIndex(event))
  }
  private pointIndex(index: number) {
    if (this.available(index)) this.move(index, false)
  }
  private click(event: MouseEvent) {
    if ((event.target as Element).closest('[data-command-back]')) return this.back()
    const index = eventIndex(event)
    if (!this.available(index)) return
    this.move(index, false)
    this.run(index)
  }
  private available(index: number) {
    const row = this.view.rows[index]
    return row && !row.item.disabled
  }
  private run(index: number) {
    const { item } = this.view.rows[index]
    if (branch(item)) {
      this.frame.selected = item.id
      this.stack.push({ parent: item, query: '' })
      return this.open()
    }
    runAction(item, this.options)
  }
  private open() {
    this.input!.value = this.frame.query
    this.input!.focus({ preventScroll: true })
    this.load()
  }
  private back() {
    if (this.stack.length === 1) return this.options.onDismiss?.()
    this.stack.pop()
    this.open()
  }
  private key(event: KeyboardEvent) {
    if (composing(event)) return
    const action = this.actions()[event.key]
    if (!action) return this.horizontal(event)
    event.preventDefault()
    action()
  }
  private actions(): Record<string, () => void> {
    return {
      ArrowDown: () => this.step(1, this.active),
      ArrowUp: () => this.step(-1, this.active),
      Home: () => this.step(1, -1),
      End: () => this.step(-1, 0),
      Enter: () => {
        if (this.available(this.active)) this.run(this.active)
      },
      Escape: () => this.escape(),
    }
  }
  private escape() {
    if (!this.frame.query) return this.back()
    this.input!.value = ''
    this.search('')
  }
  private horizontal(event: KeyboardEvent) {
    if (this.frame.query) return
    if (event.key === 'ArrowRight') return this.enterPage(event)
    this.leavePage(event)
  }
  private enterPage(event: KeyboardEvent) {
    if (this.active < 0) return
    if (!branch(this.view.rows[this.active].item)) return
    event.preventDefault()
    this.run(this.active)
  }
  private leavePage(event: KeyboardEvent) {
    if (!this.frame.parent) return
    if (!['ArrowLeft', 'Backspace'].includes(event.key)) return
    event.preventDefault()
    this.back()
  }
  private step(delta: number, start: number) {
    const count = this.view.rows.length
    for (let i = 1; i <= count; i++) {
      const index = (start + delta * i + count) % count
      if (this.available(index)) return this.move(index, true)
    }
  }
}
function eventIndex(event: MouseEvent) {
  return Number((event.target as Element).closest<HTMLElement>('[data-command-index]')?.dataset.commandIndex)
}
function selectedIndex(rows: Row[], id?: string) {
  const found = rows.findIndex((row) => row.item.id === id && !row.item.disabled)
  return found < 0 ? rows.findIndex((row) => !row.item.disabled) : found
}
function reveal(list: HTMLElement, active: HTMLElement) {
  const box = active.getBoundingClientRect()
  const viewport = list.getBoundingClientRect()
  const inset = Math.min(32, list.clientHeight / 4)
  if (box.top < viewport.top + inset) list.scrollTop += box.top - viewport.top - inset
  else if (box.bottom > viewport.bottom - inset) list.scrollTop += box.bottom - viewport.bottom + inset
}
export function fieldProps(options: CommandOptions, view: CommandView) {
  return {
    role: 'combobox' as const,
    'aria-expanded': true,
    'aria-autocomplete': 'list' as const,
    'aria-label': view.parent?.label ?? commandLabel(options),

    placeholder: placeholder(view.parent, options),
  }
}
function placeholder(parent: CommandItem | undefined, options: CommandOptions) {
  if (!parent) return rootPlaceholder(options)
  return parent.placeholder ?? parent.label + '…'
}
function rootPlaceholder(options: CommandOptions) {
  return options.placeholder ?? 'Type a command or search…'
}
export function commandLabel(options: CommandOptions) {
  return options.label ?? 'Commands'
}
export function commandClass(extra = '') {
  return [classes.root, glassClass, 'kit-glass-panel', extra].join(' ')
}
export function backLabel(options: CommandOptions) {
  return options.backLabel ?? 'Back'
}
export function badgeVariant(item: CommandItem) {
  return typeof item.badge === 'number' ? 'default' : 'accent'
}
