import { swipePreviews, previewCards } from '../../lib/list-preview'
import '../../theme.css'
import { arrange, connectOrder, itemOf, triggers, type OrderChange } from '../../lib/tab-order'
import { placePanel } from '../../lib/anchor'
import { axis, edge, fadeLength, horizontal, scrollEdges, setOffset, wheel } from '../../lib/scroll-edges'
import { glassClass, glassPopovers } from '../glass/glass'
import { classes as base } from './tabs.gen'
import './tabs.gen.css'
export const classes = { ...base, preview: base.preview + ' ' + glassClass + ' kit-glass-panel' }
export type TabsOptions = {
  value?: string
  defaultValue?: string
  reorderable?: boolean
  order?: readonly string[]
  defaultOrder?: readonly string[]
  onOrderChange?: OrderChange
  onValueChange?: (value: string) => void
  variant?: 'default' | 'underline'
  orientation?: 'horizontal' | 'vertical'
  scrollMode?: 'buttons' | 'hover'
}
export type ListOptions = { previousLabel?: string; nextLabel?: string }
type Tab = HTMLButtonElement
type Change = (value: string) => void
const getTab = (item: Element) =>
  item.querySelector<Tab>(':scope > [role=tab], :scope > kit-tabs-trigger > [role=tab]')
const enabled = (tab: Tab) => !tab.matches(':disabled,[aria-disabled=true]')
let serial = 0
function identify(el: HTMLElement) {
  if (!el.id) el.id = 'kit-tab-' + ++serial
  return el.id
}
function details(tab: Tab) {
  const item = itemOf(tab)
  const descriptions = item.querySelectorAll<HTMLElement>(
    ':scope > [data-tabs-preview],:scope > [data-tabs-badge]',
  )
  const ids = externalDescriptions(tab)
  const owned = Array.from(descriptions, identify)
  owned.forEach((id) => ids.add(id))
  updateDescriptions(tab, owned, ids)
  if (item.querySelector('[data-tabs-close]:enabled')) tab.setAttribute('aria-keyshortcuts', 'Delete')
}
function externalDescriptions(tab: Tab) {
  const ids = new Set(tab.getAttribute('aria-describedby')?.split(' '))
  tab.dataset.tabsDescriptions?.split(' ').forEach((id) => ids.delete(id))
  return ids
}
function updateDescriptions(tab: Tab, owned: string[], ids: Set<string>) {
  tab.dataset.tabsDescriptions = owned.join(' ')
  if (ids.size) tab.setAttribute('aria-describedby', Array.from(ids).join(' '))
  else tab.removeAttribute('aria-describedby')
}
function link(tab: Tab, panel?: HTMLElement) {
  details(tab)
  if (!panel) return
  tab.setAttribute('aria-controls', identify(panel))
  panel.setAttribute('aria-labelledby', identify(tab))
}
function select(root: HTMLElement, list: HTMLElement, selected?: Tab) {
  const panels = Array.from(root.querySelectorAll<HTMLElement>(':scope > [role=tabpanel]'))
  const byValue = new Map(panels.map((p) => [p.dataset.value, p]))
  for (const tab of triggers(list)) {
    link(tab, byValue.get(tab.dataset.value))
    tab.setAttribute('aria-selected', String(tab === selected))
    tab.tabIndex = tab === selected ? 0 : -1
  }
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.value !== selected?.dataset.value
  })
}
export function connectTabs(root: HTMLElement, change: Change, reorder: OrderChange = () => {}) {
  const events = new AbortController()
  glassPopovers(root, events.signal)
  let release = () => {}
  queueMicrotask(() => {
    if (events.signal.aborted) return
    const list = root.querySelector<HTMLElement>('[data-tabs-list]')
    if (!list) return
    connectOrder(root, list, events.signal, reorder)
    release = setup(root, list, change, events.signal)
  })
  return () => {
    events.abort()
    release()
  }
}
function shouldReveal(tab: Tab | undefined, changed: boolean): tab is Tab {
  if (!tab) return false
  return changed || tab.matches(':focus-visible')
}
function setup(root: HTMLElement, list: HTMLElement, change: Change, signal: AbortSignal) {
  let value = initialValue(root, list)
  let selected: Tab | undefined
  let index = 0
  const fade = scrollEdges(list, signal)
  swipePreviews(list, signal, previewFor)
  const dismiss = previews(list, signal)
  const highlight = trackHighlight(list, signal)
  function apply(next?: Tab) {
    list.toggleAttribute('data-slide', canSlide(list, selected, next))
    const changed = selected !== next
    selected = next
    value = next?.dataset.value
    select(root, list, next)
    if (shouldReveal(next, changed)) reveal(list, itemOf(next))
    layout()
  }
  function layout() {
    indicator(root, list, selected)
    highlight()
    fade()
  }
  function refresh() {
    sync(root, list)
    const tabs = triggers(list).filter(enabled)
    const wanted = controlled(root, value)
    const next = resolve(tabs, wanted, index)
    const lost = removed(selected)
    apply(next)
    index = Math.max(0, tabs.indexOf(next!))
    if (lost && next) next.focus({ preventScroll: true })
  }
  function choose(tab: Tab) {
    if (unavailable(tab, selected)) return
    index = triggers(list).filter(enabled).indexOf(tab)
    if (root.dataset.value === undefined) apply(tab)
    change(tab.dataset.value!)
  }
  listen(list, signal, choose, fade)
  const cleanup = observe(root, list, refresh, layout)
  return () => {
    cleanup()
    dismiss()
  }
}
function listen(list: HTMLElement, signal: AbortSignal, choose: (tab: Tab) => void, fade: () => void) {
  list.addEventListener('click', (e) => click(e, choose), { signal })
  list.addEventListener(
    'keydown',
    (e) => {
      if (!e.defaultPrevented) keys(e, list, choose)
    },
    { signal },
  )
  list.addEventListener('wheel', (e) => wheel(list, e), { signal, passive: false })
  list.parentElement!.addEventListener('click', (e) => page(e, list), { signal })
  list.addEventListener('transitionend', fade, { signal })
  list.addEventListener('transitioncancel', fade, { signal })
}
function highlightedTab(list: HTMLElement, hovered?: Tab) {
  if (hovered && list.contains(hovered)) return enabledHover(hovered)
  return list.querySelector<Tab>('[role=tab]:focus-visible')
}
function enabledHover(tab: Tab) {
  return enabled(tab) ? tab : null
}
function trackHighlight(list: HTMLElement, signal: AbortSignal) {
  const strip = list.parentElement!
  let hovered: Tab | undefined
  function update() {
    if (!list.matches('[data-indicator][data-axis=horizontal]')) return clear()
    const tab = highlightedTab(list, hovered)
    if (!tab) return clear()
    paintHighlight(strip, itemOf(tab))
  }
  function clear() {
    strip.removeAttribute('data-highlight')
  }
  function leave() {
    hovered = undefined
    update()
  }
  function point(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    const item = (event.target as Element).closest<HTMLElement>('[data-tabs-item],[role=tab]')
    if (item) hover(item)
  }
  function hover(item: HTMLElement) {
    const tab = item.matches('[role=tab]') ? (item as Tab) : getTab(item)
    if (!tab) return leave()
    hovered = tab
    update()
  }
  list.addEventListener('pointerover', point, { signal })
  list.addEventListener('pointerleave', leave, { signal })
  list.addEventListener('focusin', update, { signal })
  list.addEventListener('focusout', update, { signal })
  list.addEventListener('keydown', leave, { signal })
  list.addEventListener('scroll', update, { signal })
  return update
}
function paintHighlight(strip: HTMLElement, item: HTMLElement) {
  const bounds = strip.getBoundingClientRect()
  const box = item.getBoundingClientRect()
  if (box.right <= bounds.left || box.left >= bounds.right) {
    strip.removeAttribute('data-highlight')
    return
  }
  const left = Math.max(box.left, bounds.left)
  const width = Math.min(box.right, bounds.right) - left
  strip.style.setProperty('--hover-left', left - bounds.left + 'px')
  strip.style.setProperty('--hover-scale', String((width + 18) / 32))
  strip.style.setProperty('--hover-top', box.top - bounds.top + 'px')
  strip.style.setProperty('--hover-bottom', bounds.bottom - box.bottom + 'px')
  strip.setAttribute('data-highlight', '')
}
function canSlide(list: HTMLElement, previous: Tab | undefined, next?: Tab) {
  return previous !== next && canMoveLine(list, previous)
}
function canMoveLine(list: HTMLElement, previous?: Tab) {
  return list.hasAttribute('data-indicator') && list.contains(previous ?? null)
}
// Position the line in the list's scroll coordinates so it travels with the tabs.
function underline(root: HTMLElement, selected?: Tab) {
  return root.dataset.tabsVariant === 'underline' && selected
}
function indicator(root: HTMLElement, list: HTMLElement, selected?: Tab) {
  const visible = underline(root, selected)
  list.toggleAttribute('data-indicator', !!visible)
  if (!visible) return
  const item = itemOf(visible)
  measureIndicator(list, item)
}
function measureIndicator(list: HTMLElement, item: HTMLElement) {
  const inline = horizontal(list)
  const offset = inline ? item.offsetLeft : item.offsetTop
  const length = inline ? item.offsetWidth : item.offsetHeight
  list.style.setProperty('--tabs-offset', offset + 'px')
  list.style.setProperty('--tabs-length', String(length))
}
function initialValue(root: HTMLElement, list: HTMLElement) {
  return (
    list.querySelector<HTMLElement>('[role=tab][aria-selected=true]')?.dataset.value ?? root.dataset.default
  )
}
function controlled(root: HTMLElement, value?: string) {
  return root.dataset.value ?? value
}
function sync(root: HTMLElement, list: HTMLElement) {
  arrange(root, list)
  // Only triggers belong to the tablist. Close buttons and previews stay siblings.
  const owner = list.querySelector<HTMLElement>(':scope > [role=tablist]')!
  owner.setAttribute('aria-owns', triggers(list).map(identify).join(' '))
  list.dataset.axis = root.dataset.orientation ?? 'horizontal'
  owner.setAttribute('aria-orientation', list.dataset.axis)
  list.dataset.scrollMode = root.dataset.scrollMode ?? 'buttons'
}
function resolve(tabs: Tab[], wanted: string | undefined, index: number) {
  return tabs.find((t) => t.dataset.value === wanted) ?? tabs[Math.min(index, tabs.length - 1)]
}
function removed(tab?: Tab) {
  return tab && !tab.isConnected
}
function observe(root: HTMLElement, list: HTMLElement, refresh: () => void, fade: () => void) {
  const resize = new ResizeObserver(fade)
  function update() {
    resize.disconnect()
    resize.observe(list)
    for (const item of list.children) resize.observe(item)
    refresh()
  }
  const mutations = new MutationObserver((records) => {
    if (records.some(relevant)) update()
  })
  mutations.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [
      'data-tabs-variant',
      'data-orientation',
      'data-scroll-mode',
      'data-order',
      'data-local-order',
      'data-value',
      'disabled',
      'aria-disabled',
    ],
  })
  update()
  return () => {
    resize.disconnect()
    mutations.disconnect()
  }
}
function relevant(record: MutationRecord) {
  const el = record.target as Element
  return (
    el.matches('[data-tabs],[role=tab],[data-tabs-item]') ||
    (el.matches('[data-tabs-list]') && record.type === 'childList')
  )
}
function unavailable(tab: Tab, selected?: Tab) {
  return !enabled(tab) || selected === tab
}
function click(event: MouseEvent, choose: (tab: Tab) => void) {
  const el = event.target as Element
  if (el.closest('[data-tabs-close],[data-tabs-preview]')) return
  const tab = targetTab(el)
  if (tab) activate(el, tab, choose)
}
function activate(el: Element, tab: Tab, choose: (tab: Tab) => void) {
  if (el.closest('[data-tabs-badge]')) tab.focus({ preventScroll: true })
  choose(tab)
}
function targetTab(el: Element) {
  return el.closest<Tab>('[role=tab]') ?? getTab(el.closest('[data-tabs-item]') ?? el)
}
function page(event: MouseEvent, list: HTMLElement) {
  const control = (event.target as Element).closest<HTMLElement>('[data-tabs-scroll]')
  if (!control) return
  const dir = control.dataset.tabsScroll === 'previous' ? -1 : 1
  const { total } = axis(list)
  const step = dir * total * 0.72
  scrollPage(list, step)
}
function scrollPage(list: HTMLElement, step: number) {
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  const delta = horizontal(list) ? { left: step * direction(list) } : { top: step }
  list.scrollBy({ ...delta, behavior })
}
function direction(list: HTMLElement) {
  return list.matches(':dir(rtl)') ? -1 : 1
}
function inset(list: HTMLElement, total: number) {
  return list.dataset.scrollMode === 'buttons' ? Math.min(48, total / 3) : fadeLength(total)
}
function reveal(list: HTMLElement, item: HTMLElement) {
  const box = item.getBoundingClientRect()
  const view = list.getBoundingClientRect()
  const { current, total } = axis(list)
  const start = horizontal(list) ? inlineStart(list, box, view) : box.top - view.top
  const size = horizontal(list) ? box.width : box.height
  const margin = Math.min(inset(list, total), Math.max(0, (total - size) / 2))
  setOffset(list, current + adjust(start, size, total, margin))
}
function inlineStart(list: HTMLElement, box: DOMRect, view: DOMRect) {
  return direction(list) === 1 ? box.left - view.left : view.right - box.right
}
function adjust(start: number, size: number, total: number, margin: number) {
  if (start < margin) return start - margin
  return Math.max(0, start + size + margin - total)
}
function keys(event: KeyboardEvent, list: HTMLElement, choose: (tab: Tab) => void) {
  const tab = (event.target as Element).closest<Tab>('[role=tab]')
  if (!tab) return
  if (event.key === 'Delete') return removeTab(event, tab)
  navigate(event, list, tab, choose)
}
function navigate(event: KeyboardEvent, list: HTMLElement, tab: Tab, choose: (tab: Tab) => void) {
  const tabs = triggers(list).filter(enabled)
  const next = destination(list, tabs, event.key, tabs.indexOf(tab))
  if (!next) return
  event.preventDefault()
  next.focus({ preventScroll: true })
  reveal(list, itemOf(next))
  choose(next)
}
function removeTab(event: KeyboardEvent, tab: Tab) {
  const close = itemOf(tab).querySelector<Tab>('[data-tabs-close]:enabled')
  if (!close) return
  event.preventDefault()
  close.click()
}
function destination(list: HTMLElement, tabs: Tab[], key: string, i: number) {
  const step = direction(list)
  const arrows: Record<string, number> = horizontal(list)
    ? { ArrowRight: step, ArrowLeft: -step }
    : { ArrowUp: -1, ArrowDown: 1 }
  const edges: Record<string, number> = { Home: 0, End: tabs.length - 1 }
  const index = edges[key] ?? (i + arrows[key] + tabs.length) % tabs.length
  return tabs[index]
}
function previewFor(target: Element) {
  if (target.closest('[data-dragging],[data-tabs-close],[data-tabs-scroll],[data-kit-tip-trigger]')) return
  const item = target.closest('[data-tabs-item]')
  return item?.querySelector<HTMLElement>('[data-tabs-preview]')
}

function previews(list: HTMLElement, signal: AbortSignal) {
  const cards = previewCards()
  let timer: number | undefined
  function close() {
    window.clearTimeout(timer)
    cards.close()
  }
  function show(event: Event) {
    const item = (event.target as Element).closest<HTMLElement>('[data-tabs-item]')
    if (item) schedule(item)
  }
  function schedule(item: HTMLElement) {
    const next = item.querySelector<HTMLElement>('[data-tabs-preview]')
    if (!next) return
    window.clearTimeout(timer)
    const open = () => {
      if (!next.isConnected || list.hasAttribute('data-dragging')) return
      cards.show(next, () => position(list, item, next))
    }
    if (cards.current()) open()
    else timer = window.setTimeout(open, 250)
  }
  list.addEventListener(
    'pointerover',
    (e) => {
      if (canPreview(list, e)) show(e)
    },
    { signal },
  )
  list.addEventListener(
    'pointerout',
    () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(close, 140)
    },
    { signal },
  )
  list.addEventListener(
    'focusin',
    (e) => {
      // Focus may be restored while the browser is still dismissing a popover.
      queueMicrotask(() => {
        if (!signal.aborted && (e.target as Element).matches('[role=tab]:focus-visible')) show(e)
      })
    },
    { signal },
  )
  outsideEvents(list, signal, close, cards.current)
  return close
}
function outsideEvents(
  list: HTMLElement,
  signal: AbortSignal,
  close: () => void,
  current: () => HTMLElement | undefined,
) {
  list.addEventListener(
    'focusout',
    (event) => {
      const next = event.relatedTarget as Element | null
      if (!list.contains(next)) return close()
      if (!previewFor(next!)) close()
    },
    { signal },
  )
  list.addEventListener('pointerdown', close, { signal })
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') close()
    },
    { signal },
  )
  document.addEventListener(
    'scroll',
    (e) => {
      if (e.target === current()) return
      if (keyboardScroll(e, list, current())) return
      close()
    },
    { signal, capture: true },
  )
  window.addEventListener('resize', close, { signal })
}
function keyboardScroll(e: Event, list: HTMLElement, card?: HTMLElement) {
  if (card) return false
  return e.target === list && list.matches(':has([role=tab]:focus-visible)')
}
function canPreview(list: HTMLElement, event: PointerEvent) {
  if (event.pointerType === 'touch') return false
  return list.dataset.scrollMode === 'buttons' || !edge(list, event)
}
function position(list: HTMLElement, item: HTMLElement, card: HTMLElement) {
  const r = item.getBoundingClientRect()
  const w = card.offsetWidth,
    h = card.offsetHeight
  const below = horizontal(list)
  const side = below
    ? beside(r.bottom, h, innerHeight, 'bottom', 'top')
    : beside(r.right, w, innerWidth, 'right', 'left')
  placePanel(card, item, { side, align: 0, gap: 8 })
}
function beside<T extends 'top' | 'bottom' | 'left' | 'right'>(
  end: number,
  size: number,
  limit: number,
  after: T,
  before: T,
) {
  return end + size + 16 <= limit ? after : before
}
