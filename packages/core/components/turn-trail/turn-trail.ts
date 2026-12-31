import '../../theme.css'
import { swipePreviews, previewCards } from '../../lib/list-preview'
import { placePanel } from '../../lib/anchor'
import {
  horizontal,
  clamp,
  axis,
  setOffset,
  scrollEdges,
  edge,
  wheel,
  fadeLength,
} from '../../lib/scroll-edges'
import { glassClass, glassPopovers } from '../glass/glass'
import { classes as base } from './turn-trail.gen'
import './turn-trail.gen.css'
export const classes = { ...base, preview: base.preview + ' ' + glassClass + ' kit-glass-panel' }
export type Side = 'left' | 'right' | 'top' | 'bottom'
export type Align = 'start' | 'center' | 'end'
export type TrailOptions = {
  viewportId: string
  side?: Side
  align?: Align
  label?: string
  onTurnSelect?: (value: string) => void
}
export type SegmentOptions = { value: string; label: string; size?: number }
export function placement({ side = 'left', align = 'center' }: Pick<TrailOptions, 'side' | 'align'>) {
  return { side, align }
}
type Mark = HTMLButtonElement
type Row = { mark: Mark; turn: HTMLElement }
const marks = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<Mark>(
      ':scope > button[data-value], :scope > kit-turn-segment > button[data-value]',
    ),
  )
export function connectTrail(root: HTMLElement, select: (value: string) => void) {
  const events = new AbortController()
  glassPopovers(root, events.signal)
  const { signal } = events

  swipePreviews(root, signal, segmentPreview)
  const preview = previews(root, signal)
  const fade = scrollEdges(root, signal)
  root.addEventListener('wheel', (event) => wheel(root, event), { signal, passive: false })
  root.addEventListener(
    'click',
    (event) => {
      const mark = target(event)
      if (!mark) return
      preview()
      select(mark.dataset.value!)
    },
    { signal },
  )
  root.addEventListener('keydown', (event) => navigate(event, root), { signal })
  const cleanup = bindChat(root, signal, fade)
  return () => {
    events.abort()
    cleanup()
    preview()
  }
}
// Bind after the viewport and its siblings finish mounting.
function bindChat(root: HTMLElement, signal: AbortSignal, fade: () => void) {
  let release = () => {}
  function bind() {
    if (signal.aborted) return
    release()
    const chat = (root.getRootNode() as Document | ShadowRoot).getElementById(root.dataset.viewport!)
    if (chat) release = track(root, chat, signal, fade)
  }
  const changes = new MutationObserver(bind)
  changes.observe(root, { attributes: true, attributeFilter: ['data-viewport'] })
  queueMicrotask(bind)
  return () => {
    changes.disconnect()
    release()
  }
}
function target(event: Event) {
  return (event.target as Element).closest<Mark>('button[data-value]:enabled')
}
function tabStops(root: HTMLElement, focus?: Mark) {
  const enabled = marks(root).filter((mark) => !mark.disabled)
  const first = focus ?? enabled.find((mark) => mark.matches(':focus,[aria-current]')) ?? enabled[0]
  enabled.forEach((mark) => {
    mark.tabIndex = mark === first ? 0 : -1
  })
}
function navigate(event: KeyboardEvent, root: HTMLElement) {
  const list = marks(root).filter((mark) => !mark.disabled)
  const index = list.indexOf(target(event)!)
  const destinations: Record<string, number> = {
    Home: 0,
    End: list.length - 1,
    ArrowUp: index - 1,
    ArrowLeft: index - 1,
    ArrowDown: index + 1,
    ArrowRight: index + 1,
  }
  if (!Object.hasOwn(destinations, event.key)) return
  event.preventDefault()
  const next = list[clamp(destinations[event.key], 0, list.length - 1)]
  if (!next) return
  tabStops(root, next)
  reveal(root, next)
  next.focus({ preventScroll: true })
}
// A smooth jump passes many turns. Keep the chosen mark and the trail
// stationary until scrolling settles or the reader takes over.
function selectionGuard(root: HTMLElement, chat: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  let timer: number | undefined
  function clear() {
    window.clearTimeout(timer)
    timer = undefined
  }
  function settle() {
    window.clearTimeout(timer)
    timer = window.setTimeout(clear, 150)
  }
  function choose(event: MouseEvent) {
    const mark = target(event)
    if (!mark) return
    unset(root.querySelector('button[aria-current]'))
    mark.setAttribute('aria-current', 'location')
    tabStops(root, mark)
    settle()
  }
  root.addEventListener('click', choose, { signal, capture: true })
  chat.addEventListener(
    'scroll',
    () => {
      if (timer !== undefined) settle()
    },
    { signal, passive: true },
  )
  for (const type of ['wheel', 'pointerdown', 'keydown'])
    chat.addEventListener(type, clear, { signal, passive: true })
  return {
    pending: () => timer !== undefined,
    dispose() {
      controller.abort()
      clear()
    },
  }
}
function track(root: HTMLElement, chat: HTMLElement, signal: AbortSignal, fade: () => void) {
  let rows: Row[] = []
  let last = chat.scrollTop,
    down = last > 0,
    frame = 0
  const selection = selectionGuard(root, chat)
  const update = () => {
    if (last !== chat.scrollTop) down = chat.scrollTop > last
    last = chat.scrollTop
    if (selection.pending()) return
    highlight(root, visible(rows, chat, down))
  }
  function measure() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      scale(rows)
      update()
      fade()
    })
  }
  const resize = new ResizeObserver(measure)
  function refresh() {
    resize.disconnect()
    resize.observe(root)
    resize.observe(chat)
    rows = pair(root, chat)
    tabStops(root)
    for (const row of rows) resize.observe(row.turn)
    measure()
  }
  const changes = observeRows(refresh, chat, root)
  chat.addEventListener('scroll', update, { signal, passive: true })
  refresh()
  return () => {
    selection.dispose()
    chat.removeEventListener('scroll', update)
    resize.disconnect()
    changes.disconnect()
    cancelAnimationFrame(frame)
  }
}
function realign(root: HTMLElement) {
  const mark = root.querySelector<Mark>('button[aria-current]')
  if (mark) reveal(root, mark)
}
function observeRows(refresh: () => void, chat: HTMLElement, root: HTMLElement) {
  const changes = new MutationObserver((records) => {
    refresh()
    if (records.some((r) => r.attributeName === 'data-side')) realign(root)
  })
  const tree = { childList: true, subtree: true, attributes: true }
  changes.observe(chat, { ...tree, attributeFilter: ['data-turn-id'] })
  changes.observe(root, {
    ...tree,
    attributeFilter: ['data-value', 'data-size', 'data-side', 'disabled'],
  })
  return changes
}
function pair(root: HTMLElement, chat: HTMLElement) {
  const byId = new Map(marks(root).map((mark) => [mark.dataset.value, mark]))
  const rows: Row[] = []
  for (const turn of chat.querySelectorAll<HTMLElement>('[data-turn-id]')) {
    const mark = byId.get(turn.dataset.turnId)
    if (mark) rows.push({ mark, turn })
  }
  return rows
}
function magnitude({ mark, turn }: Row) {
  const size = Number(mark.dataset.size)
  return size > 0 && Number.isFinite(size) ? size : turn.offsetHeight
}
export function segmentLength(size: number, max: number) {
  return clamp((16 * size) / max, 7, 16) + 'px'
}
function scale(rows: Row[]) {
  const sizes = rows.map(magnitude)
  const max = sizes.reduce((a, b) => Math.max(a, b), 1)
  rows.forEach(({ mark }, i) => mark.style.setProperty('--length', segmentLength(sizes[i], max)))
}
// Search the ordered chat without walking every turn on each scroll.
function visible(rows: Row[], chat: HTMLElement, down: boolean) {
  const top = chat.getBoundingClientRect().top + chat.clientTop
  const bottom = top + chat.clientHeight
  const lo = boundary(rows, down, top, bottom)
  const row = rows[down ? lo - 1 : lo]
  return intersects(row, top, bottom) ? row : undefined
}
function boundary(rows: Row[], down: boolean, top: number, bottom: number) {
  let lo = 0,
    hi = rows.length
  while (lo < hi) {
    const middle = (lo + hi) >>> 1
    const rect = rows[middle].turn.getBoundingClientRect()
    if (before(rect, down, top, bottom)) lo = middle + 1
    else hi = middle
  }
  return lo
}
function before(rect: DOMRect, down: boolean, top: number, bottom: number) {
  return down ? rect.top < bottom : rect.bottom <= top
}
function intersects(row: Row | undefined, top: number, bottom: number) {
  if (!row) return false
  const box = row.turn.getBoundingClientRect()
  return box.bottom > top && box.top < bottom
}
function unset(prev: Element | null) {
  prev?.removeAttribute('aria-current')
}
function highlight(root: HTMLElement, row?: Row) {
  if (!row) return unset(root.querySelector('button[aria-current]'))
  const { mark } = row
  const prev = root.querySelector('button[aria-current]')
  if (prev === mark) return
  unset(prev)
  mark.setAttribute('aria-current', 'location')
  follow(root, mark, prev === null)
}
function follow(root: HTMLElement, mark: Mark, initial: boolean) {
  if (root.matches(':has(:focus-visible)')) return
  updateTabStop(root, mark)
  if (shouldReveal(root, initial)) reveal(root, mark)
}
function shouldReveal(root: HTMLElement, initial: boolean) {
  return initial || !root.matches(':hover')
}
function updateTabStop(root: HTMLElement, mark: Mark) {
  const prev = root.querySelector<Mark>('button[tabindex="0"]')
  if (!mark.disabled) {
    if (prev) prev.tabIndex = -1
    mark.tabIndex = 0
  }
}
function reveal(root: HTMLElement, mark: Mark) {
  const x = horizontal(root)
  const pos = x ? mark.offsetLeft : mark.offsetTop
  const length = x ? mark.offsetWidth : mark.offsetHeight
  const { current, total } = axis(root)
  const margin = Math.min(fadeLength(total), Math.max(0, (total - length) / 2))
  const next = clamp(current, pos + length + margin - total, pos - margin)
  setOffset(root, next)
}
function segmentPreview(element: Element) {
  const mark = element.closest<Mark>('button[data-value]:enabled')
  return mark?.querySelector<HTMLElement>(':scope > [popover]')
}
function previews(root: HTMLElement, signal: AbortSignal) {
  const cards = previewCards()
  let timer: number | undefined
  function close() {
    window.clearTimeout(timer)
    cards.close()
  }
  function show(event: Event) {
    const mark = target(event)
    if (!mark) return
    const next = mark.querySelector<HTMLElement>(':scope > [popover]')!
    window.clearTimeout(timer)
    cards.show(next, () => position(next, mark, root.dataset.side!))
  }
  root.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'touch' && !edge(root, e)) show(e)
    },
    { signal },
  )
  root.addEventListener(
    'pointerout',
    () => {
      timer = window.setTimeout(close, 140)
    },
    { signal },
  )
  root.addEventListener(
    'focusin',
    (e) => {
      // Focus may be restored while the browser is still dismissing a popover.
      queueMicrotask(() => {
        if (!signal.aborted && (e.target as Element).matches('button[data-value]:enabled:focus-visible'))
          show(e)
      })
    },
    { signal },
  )
  root.addEventListener(
    'focusout',
    (event) => {
      if (!root.contains(event.relatedTarget as Node | null)) close()
    },
    { signal },
  )
  dismiss(root, signal, close, cards.current)
  return close
}
function dismissOnScroll(target: EventTarget | null, root: HTMLElement, card?: HTMLElement) {
  if (target === root) return !root.matches(':has(:focus-visible)')
  return target !== card
}
function dismiss(
  root: HTMLElement,
  signal: AbortSignal,
  close: () => void,
  current: () => HTMLElement | undefined,
) {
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
      if (dismissOnScroll(e.target, root, current())) close()
    },
    { signal, capture: true },
  )
  window.addEventListener('resize', close, { signal })
}
function position(card: HTMLElement, mark: Mark, side: string) {
  const facing = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' } as const
  placePanel(card, mark, { side: facing[side as keyof typeof facing] ?? 'left', gap: 4 })
}
