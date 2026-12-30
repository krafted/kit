import { classes } from './turn-trail.gen'
import './turn-trail.gen.css'
export { classes }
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
const marks = (root: HTMLElement) => Array.from(root.querySelectorAll<Mark>(':scope > button[data-value]'))
const horizontal = (root: HTMLElement) => root.matches('[data-side=top],[data-side=bottom]')
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(x, max))

export function connectTrail(root: HTMLElement, select: (value: string) => void) {
  const events = new AbortController()
  const { signal } = events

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
// Lit sets refs before attributes and siblings have finished mounting.
function bindChat(root: HTMLElement, signal: AbortSignal, fade: () => void) {
  let release = () => {}
  function bind() {
    if (signal.aborted) return
    release()
    const chat = root.ownerDocument.getElementById(root.dataset.viewport!)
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
function setOffset(root: HTMLElement, value: number) {
  root[horizontal(root) ? 'scrollLeft' : 'scrollTop'] = value
}
function axis(root: HTMLElement) {
  return horizontal(root)
    ? { current: root.scrollLeft, total: root.clientWidth, extent: root.scrollWidth }
    : { current: root.scrollTop, total: root.clientHeight, extent: root.scrollHeight }
}
function scrollEdges(root: HTMLElement, signal: AbortSignal) {
  let speed = 0,
    frame = 0,
    last = 0,
    fraction = 0
  function fade() {
    const { current, total, extent } = axis(root)
    root.toggleAttribute('data-before', current > 0.5)
    root.toggleAttribute('data-after', extent - current - total > 0.5)
    if (speed && !canMove(root, speed)) stop()
  }
  function stop() {
    speed = fraction = 0
    cancelAnimationFrame(frame)
  }
  function tick(time: number) {
    const current = axis(root).current
    const delta = fraction + (speed * clamp(time - last, 0, 50)) / 1000
    last = time
    setOffset(root, current + delta)
    fraction = delta - (axis(root).current - current)
    fade()
    if (speed) frame = requestAnimationFrame(tick)
  }
  function move(event: PointerEvent) {
    const next = edge(root, event)
    if (!next) return stop()
    if (!speed) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    speed = next
  }
  physicalMotion(root, signal, move)
  root.addEventListener('wheel', stop, { signal, passive: true })
  window.addEventListener('blur', stop, { signal })
  root.addEventListener('pointerleave', stop, { signal })
  root.addEventListener('pointerdown', stop, { signal })
  root.addEventListener('scroll', fade, { signal, passive: true })
  signal.addEventListener('abort', stop)
  return fade
}
// WebKit also sends pointer moves when a scrolled mark slides under a stationary cursor.
function physicalMotion(root: HTMLElement, signal: AbortSignal, move: (e: PointerEvent) => void) {
  let last = ''
  function motion(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const point = event.clientX + ',' + event.clientY
    if (last === point) return
    last = point
    move(event)
  }
  root.addEventListener('pointermove', motion, { signal })
  root.addEventListener(
    'pointerleave',
    () => {
      last = ''
    },
    { signal },
  )
}
function wheel(root: HTMLElement, event: WheelEvent) {
  if (!horizontal(root)) return
  if (!verticalWheel(event)) return
  event.preventDefault()
  root.scrollLeft += event.deltaY * wheelUnit(root, event.deltaMode)
}
function verticalWheel(event: WheelEvent) {
  return !event.ctrlKey && Math.abs(event.deltaX) < Math.abs(event.deltaY)
}
function wheelUnit(root: HTMLElement, mode: number) {
  if (mode === WheelEvent.DOM_DELTA_PAGE) return root.clientWidth
  return mode === WheelEvent.DOM_DELTA_LINE ? 16 : 1
}
function canMove(root: HTMLElement, dir: number) {
  return root.hasAttribute(dir < 0 ? 'data-before' : 'data-after')
}
// Match the mask on both axes, including short trails.
function fadeLength(total: number) {
  return Math.min(32, total / 4)
}
function edge(root: HTMLElement, event: PointerEvent) {
  const rect = root.getBoundingClientRect()
  const pos = horizontal(root) ? event.clientX - rect.left : event.clientY - rect.top
  const { total } = axis(root)
  const zone = fadeLength(total)
  if (outside(event, rect)) return 0
  return edgeSpeed(root, pos, total, zone)
}
function edgeSpeed(root: HTMLElement, pos: number, total: number, zone: number) {
  const depth = Math.max(0, 1 - Math.min(pos, total - pos) / zone)
  const speed = Math.sign(pos - total / 2) * 96 * depth * depth
  return canMove(root, speed) ? speed : 0
}
function outside(e: PointerEvent, r: DOMRect) {
  return !within(e.clientX, r.left, r.right) || !within(e.clientY, r.top, r.bottom)
}
function within(n: number, min: number, max: number) {
  return n >= min && n <= max
}
function previews(root: HTMLElement, signal: AbortSignal) {
  let card: HTMLElement | undefined
  let timer: number | undefined
  function close() {
    window.clearTimeout(timer)
    card?.hidePopover()
    card = undefined
  }
  function show(event: Event) {
    const mark = target(event)
    if (!mark) return
    const next = mark.querySelector<HTMLElement>(':scope > [popover]')!
    window.clearTimeout(timer)
    if (card === next) return
    close()
    card = next
    card.showPopover()
    position(card, mark, root.dataset.side!)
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
      if (target(e)?.matches(':focus-visible')) show(e)
    },
    { signal },
  )
  root.addEventListener('focusout', close, { signal })
  dismiss(root, signal, close, () => card)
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
  const r = mark.getBoundingClientRect()
  const w = card.offsetWidth,
    h = card.offsetHeight
  let x = r.left + (r.width - w) / 2,
    y = r.top + (r.height - h) / 2
  if (side === 'left') x = r.right + 4
  if (side === 'right') x = r.left - w - 4
  y = verticalPosition(side, y, r, h)
  card.style.left = clamp(x, 8, innerWidth - w - 8) + 'px'
  card.style.top = clamp(y, 8, innerHeight - h - 8) + 'px'
}
function verticalPosition(side: string, y: number, r: DOMRect, h: number) {
  if (side === 'top') return r.bottom + 4
  if (side === 'bottom') return r.top - h - 4
  return y
}
