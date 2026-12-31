import { clamp, edgeMotion, horizontal, type Point } from './scroll-edges'
import { touchDrag } from './touch-drag'

type Tab = HTMLButtonElement
export type OrderChange = (order: string[]) => void

export const itemOf = (tab: Tab) => tab.closest<HTMLElement>('[data-tabs-item]') ?? tab
const values = (tabs: Tab[]) => tabs.map((tab) => tab.dataset.value!)
function children(list: HTMLElement) {
  return Array.from(list.querySelectorAll<Tab>(':scope > [role=tab], :scope > [data-tabs-item] [role=tab]'))
}
export function triggers(list: HTMLElement) {
  return children(list).sort((a, b) => Number(itemOf(a).style.order) - Number(itemOf(b).style.order))
}

function order(root: HTMLElement) {
  return root.dataset.order ?? root.dataset.localOrder ?? root.dataset.defaultOrder
}
// Use flex order so renderers retain ownership of their keyed children.
export function arrange(root: HTMLElement, list: HTMLElement) {
  const raw = order(root)
  if (!raw) return
  const keys: string[] = JSON.parse(raw)
  const rank = new Map(keys.map((id, i) => [id, i]))
  children(list).forEach((tab) => {
    itemOf(tab).style.order = String(rank.get(tab.dataset.value!) ?? keys.length)
  })
}

function reorder(root: HTMLElement, tabs: Tab[], from: number, to: number, change: OrderChange) {
  if (from === to) return
  const next = values(tabs)
  next.splice(to, 0, ...next.splice(from, 1))
  if (root.dataset.order === undefined) root.dataset.localOrder = JSON.stringify(next)
  change(next)
}
function axisKey(list: HTMLElement, key: string) {
  const sign = list.matches(':dir(rtl)') ? -1 : 1
  const arrows: Record<string, number> = horizontal(list)
    ? { ArrowLeft: -sign, ArrowRight: sign }
    : { ArrowUp: -1, ArrowDown: 1 }
  return arrows[key]
}

function shortcut(event: KeyboardEvent) {
  return event.altKey && event.shiftKey
}
function keyMove(event: KeyboardEvent, list: HTMLElement, change: OrderChange, root: HTMLElement) {
  if (!shortcut(event)) return
  const step = axisKey(list, event.key)
  if (!step) return
  moveFocused(event, list, step, change, root)
}
function moveFocused(
  event: KeyboardEvent,
  list: HTMLElement,
  step: number,
  change: OrderChange,
  root: HTMLElement,
) {
  const tabs = triggers(list)
  const from = tabs.indexOf(event.target as Tab)
  if (from < 0) return
  event.preventDefault()
  if (tabs[from + step]) reorder(root, tabs, from, from + step, change)
}

function draggable(target: Element) {
  if (target.closest('[data-tabs-close],[data-tabs-preview]')) return
  const item = target.closest<HTMLElement>('[data-tabs-item],[role=tab]')
  if (!item) return
  return tabFor(item)
}
function tabFor(item: HTMLElement) {
  return item.matches('[role=tab]') ? (item as Tab) : item.querySelector<Tab>('[role=tab]')
}
function offset(item: HTMLElement, inline: boolean) {
  return inline ? item.offsetLeft : item.offsetTop
}
function length(item: HTMLElement, inline: boolean) {
  return inline ? item.offsetWidth : item.offsetHeight
}
function coordinate(p: Point, inline: boolean) {
  return inline ? p.clientX : p.clientY
}
function scroll(list: HTMLElement, inline: boolean) {
  return inline ? list.scrollLeft : list.scrollTop
}
function shift(item: HTMLElement, inline: boolean, pixels: number) {
  item.style.translate = inline ? pixels + 'px 0' : '0 ' + pixels + 'px'
}
function between(i: number, first: number, last: number) {
  return i >= first && i <= last
}
function displace(items: HTMLElement[], from: number, to: number, inline: boolean, direction: number) {
  const first = Math.min(from, to)
  const last = Math.max(from, to)
  const gap =
    Math.abs(offset(items[1], inline) - offset(items[0], inline)) -
    length(direction === 1 ? items[0] : items[1], inline)
  const delta = (length(items[from], inline) + gap) * Math.sign(from - to) * direction
  items.forEach((item, i) => {
    if (i === from) return
    shift(item, inline, between(i, first, last) ? delta : 0)
  })
}
function preview(list: HTMLElement, items: HTMLElement[], from: number, origin: Point) {
  const inline = horizontal(list)
  const direction = inline && list.matches(':dir(rtl)') ? -1 : 1
  const item = items[from]
  const start = coordinate(origin, inline) + scroll(list, inline)
  const center = offset(item, inline) + length(item, inline) / 2
  const sizes = items.map((i) => offset(i, inline))
  const min = Math.min(...sizes) - offset(item, inline)
  const max =
    Math.max(...items.map((i) => offset(i, inline) + length(i, inline))) -
    offset(item, inline) -
    length(item, inline)
  const others = items.filter((i) => i !== item).map((i) => offset(i, inline) + length(i, inline) / 2)
  return (p: Point) => {
    const delta = coordinate(p, inline) + scroll(list, inline) - start
    const to = others.filter((mid) => direction * (center + delta - mid) >= 0).length
    shift(item, inline, clamp(delta, min, max))
    displace(items, from, to, inline, direction)
    return to
  }
}

function drag(list: HTMLElement, tabs: Tab[], from: number, origin: Point, commit: (to: number) => void) {
  const items = tabs.map(itemOf)
  const controller = new AbortController()
  const draw = preview(list, items, from, origin)
  let to = from
  const update = (point: Point) => {
    to = draw(point)
  }
  const motion = edgeMotion(list, controller.signal, update)
  list.dataset.dragging = ''
  items[from].dataset.dragged = ''
  function move(p: Point) {
    update(p)
    motion.move(p)
  }
  function end(p?: Point) {
    controller.abort()
    delete list.dataset.dragging
    delete items[from].dataset.dragged
    items.forEach((item) => item.style.removeProperty('translate'))
    if (p) commit(to)
  }
  return { move, end }
}
type Start = (el: Element, p: Point) => ReturnType<typeof drag> | undefined
function matches(e: PointerEvent, first?: PointerEvent) {
  return e.pointerId === first?.pointerId
}
function advance(gesture: ReturnType<typeof drag> | undefined, e: PointerEvent) {
  gesture?.move(e)
  return gesture
}
function mouseDrag(list: HTMLElement, signal: AbortSignal, start: Start) {
  let first: PointerEvent | undefined
  let gesture: ReturnType<typeof drag> | undefined
  let suppress = false
  function down(e: PointerEvent) {
    suppress = false
    if (e.pointerType === 'touch' || e.button !== 0) return
    first = e
  }
  function move(e: PointerEvent) {
    if (!matches(e, first)) return
    gesture = advance(gesture ?? begin(e, first!), e)
  }
  function begin(e: PointerEvent, origin: PointerEvent) {
    if (Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY) < 5) return
    const next = start(origin.target as Element, origin)
    if (next) list.setPointerCapture(e.pointerId)
    return next
  }
  function stop(e?: PointerEvent) {
    first = undefined
    suppress = !!gesture
    gesture?.end(e)
    gesture = undefined
  }
  function click(e: MouseEvent) {
    if (!suppress || !e.detail) return
    suppress = false
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  list.addEventListener('pointerdown', down, { signal })
  window.addEventListener('pointermove', move, { signal })
  window.addEventListener('pointerup', (e) => matches(e, first) && stop(e), { signal })
  window.addEventListener('pointercancel', () => stop(), { signal })
  window.addEventListener('blur', () => stop(), { signal })
  list.addEventListener('click', click, { signal, capture: true })
  list.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') stop()
    },
    { signal },
  )
  signal.addEventListener('abort', () => stop())
}

function movable(tabs: Tab[], from: number) {
  return from >= 0 && tabs.length > 1 && !tabs[from].matches(':disabled,[aria-disabled=true]')
}
export function connectOrder(root: HTMLElement, list: HTMLElement, signal: AbortSignal, change: OrderChange) {
  function start(el: Element, point: Point) {
    const tab = draggable(el)
    if (!tab) return
    const tabs = triggers(list)
    const from = tabs.indexOf(tab)
    if (!movable(tabs, from)) return
    return drag(list, tabs, from, point, (to) => reorder(root, tabs, from, to, change))
  }
  let current: AbortController | undefined
  function refresh() {
    current?.abort()
    if (root.dataset.reorderable !== 'true') return
    current = new AbortController()
    const { signal } = current
    mouseDrag(list, signal, start)
    touchDrag(list, signal, start, () => 260)
    list.addEventListener('keydown', (e) => keyMove(e, list, change, root), { signal, capture: true })
  }
  const observer = new MutationObserver(refresh)
  observer.observe(root, { attributes: true, attributeFilter: ['data-reorderable'] })
  refresh()
  signal.addEventListener('abort', () => {
    current?.abort()
    observer.disconnect()
  })
}
