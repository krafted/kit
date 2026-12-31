import '../../theme.css'
import { touchList } from '../../lib/touch-drag'
import { scrollEdges, edgeMotion, type Point as ClientPoint } from '../../lib/scroll-edges'
import { placePanel, releasePanel } from '../../lib/anchor'
import { trackMenuFocus } from '../../lib/row-highlight'
import { glassClass, glassPopovers } from '../glass/glass'
import { classes as base } from './menu.gen'
import './menu.gen.css'
export const classes = { ...base, content: base.content + ' ' + glassClass + ' kit-glass-panel' }

export function connectMenu(root: HTMLElement) {
  const trigger = root.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!
  const panel = root.querySelector<HTMLElement>('[role="menu"]')!
  const events = new AbortController()
  glassPopovers(root, events.signal)
  const { signal } = events
  connectList(panel, signal)
  label(trigger, panel)
  const context = trigger.hasAttribute('data-context-trigger')
  let point: Point | undefined
  const place = () => (point ? atPoint(point, panel) : position(trigger, panel))
  const expanded = (open: boolean) => trigger.setAttribute('aria-expanded', String(open))
  expanded(false)
  function open(index: number) {
    panel.showPopover()
    if (!panel.matches(':popover-open')) return
    place()
    focusEdge(panel, index)
  }
  function close() {
    panel.hidePopover()
    trigger.focus({ preventScroll: true })
  }

  function showAt(p: Point) {
    point = p
    open(0)
  }
  if (context) contextTrigger(trigger, panel, showAt, signal)
  else primaryTrigger(trigger, panel, open, close, signal)
  panel.addEventListener('beforetoggle', (event) => expanded(event.newState === 'open'), { signal })
  panel.addEventListener('pointermove', highlight, { signal })
  panel.addEventListener('keydown', (event) => navigate(event, panel, close), { signal })
  panel.addEventListener(
    'click',
    (event) => {
      if ((event.target as Element).closest('[role^="menuitem"]:enabled')) close()
    },
    { signal },
  )
  const follow = () => {
    if (panel.matches(':popover-open')) place()
  }
  window.addEventListener('resize', follow, { signal })
  document.addEventListener('scroll', follow, { capture: true, signal })
  signal.addEventListener('abort', () => releasePanel(panel))
  return () => events.abort()
}
function menuList(panel: HTMLElement) {
  return panel.querySelector<HTMLElement>('[data-menu-list]')!
}
const enabledItem = '[role^="menuitem"]:enabled:not([aria-disabled=true])'
function connectList(panel: HTMLElement, signal: AbortSignal) {
  const list = menuList(panel)
  list.dataset.scrollMode = 'buttons'
  const fade = scrollEdges(list, signal)
  const resize = new ResizeObserver(fade)
  resize.observe(list)
  signal.addEventListener('abort', () => resize.disconnect())
  trackMenuFocus(list, signal)
  panel.addEventListener('beforetoggle', () => list.removeAttribute('data-row-highlight'), { signal })
  list.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'touch')
        focusItem((event.target as Element).closest<HTMLElement>(enabledItem))
    },
    { signal },
  )
  touchList(list, signal, enabledItem, focusItem)
}
function focusEdge(panel: HTMLElement, index: number) {
  const list = menuList(panel)
  list.scrollTop = index < 0 ? list.scrollHeight : 0
  focusItem(items(panel).at(index) ?? panel)
}
function primaryTrigger(
  trigger: HTMLButtonElement,
  panel: HTMLElement,
  open: (index: number) => void,
  close: () => void,
  signal: AbortSignal,
) {
  trigger.popoverTargetElement = panel
  dragSelect(trigger, panel, () => open(0), signal, false)
  trigger.addEventListener('keydown', (event) => triggerKey(event, open), { signal })
  trigger.addEventListener(
    'click',
    (event) => {
      event.preventDefault()
      if (panel.matches(':popover-open')) close()
      else open(0)
    },
    { signal },
  )
}
type Point = { x: number; y: number }
function atPoint(point: Point, panel: HTMLElement) {
  panel.style.maxHeight = 'min(var(--menu-height, 100dvh), 100dvh - 16px)'
  placePanel(panel, new DOMRect(point.x, point.y), { side: 'point' })
}
function keyboardPoint(trigger: HTMLElement) {
  const box = trigger.getBoundingClientRect()
  return { x: box.left, y: box.bottom }
}
function contextTrigger(
  trigger: HTMLElement,
  panel: HTMLElement,
  open: (p: Point) => void,
  signal: AbortSignal,
) {
  let secondary = false
  function reset() {
    secondary = false
  }
  document.addEventListener('pointerdown', reset, { capture: true, signal })
  function show(event: PointerEvent) {
    secondary = true
    open({ x: event.clientX, y: event.clientY })
  }
  dragSelect(trigger, panel, show, signal, true)
  longPress(trigger, panel, show, signal)
  trigger.addEventListener(
    'keydown',
    (e) => {
      reset()
      if (!isContextKey(e)) return
      e.preventDefault()
      open(keyboardPoint(trigger))
    },
    { signal },
  )
  trigger.addEventListener(
    'click',
    (e) => {
      if (!e.detail) open(keyboardPoint(trigger))
    },
    { signal },
  )
  function outside(e: MouseEvent) {
    return !secondary && !trigger.contains(e.target as Node)
  }
  function native(e: MouseEvent) {
    if (outside(e)) return
    e.preventDefault()
    if (!secondary) open(contextPoint(trigger, e))
  }
  document.addEventListener('contextmenu', native, { capture: true, signal })
}
function contextPoint(trigger: HTMLElement, e: MouseEvent) {
  return e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : keyboardPoint(trigger)
}
function isContextKey(e: KeyboardEvent) {
  if (e.shiftKey) return e.key === 'F10'
  return ['ContextMenu', 'Enter', ' '].includes(e.key)
}
// WebKit can dispatch pointermove under a stationary mouse when a popover appears.
function stationary(event: PointerEvent) {
  return event.pointerType === 'mouse' && event.movementX === 0 && event.movementY === 0
}
function highlight(event: PointerEvent) {
  if (stationary(event)) return
  if (event.pointerType === 'touch') return
  const item = (event.target as Element).closest<HTMLElement>(
    '[role^="menuitem"]:enabled:not([aria-disabled="true"])',
  )
  focusItem(item)
}
function items(panel: HTMLElement) {
  return Array.from(
    panel.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:enabled:not([aria-disabled="true"])'),
  )
}
function triggerKey(event: KeyboardEvent, open: (index: number) => void) {
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
  event.preventDefault()
  open(event.key === 'ArrowUp' ? -1 : 0)
}
function navigate(event: KeyboardEvent, panel: HTMLElement, close: () => void) {
  if (event.key === 'Tab') return close()
  if (event.key === 'Escape') {
    event.preventDefault()
    return close()
  }
  move(event, items(panel))
}
function move(event: KeyboardEvent, list: HTMLElement[]) {
  const index = list.indexOf(event.target as HTMLElement)
  const keys: Record<string, number> = {
    Home: 0,
    End: -1,
    ArrowDown: (index + 1) % list.length,
    ArrowUp: index - 1,
  }
  if (Object.hasOwn(keys, event.key)) {
    event.preventDefault()
    list.at(keys[event.key])?.focus()
    return
  }
  search(event, list, index)
}
function search(event: KeyboardEvent, list: HTMLElement[], index: number) {
  if (!/^\S$/.test(event.key)) return
  const ordered = list.slice(index + 1).concat(list.slice(0, index + 1))
  ordered.find((el) => el.innerText.trim().toLowerCase().startsWith(event.key.toLowerCase()))?.focus()
}
function position(trigger: HTMLElement, panel: HTMLElement) {
  if (!panel.dataset.side || panel.dataset.side === 'center') {
    panel.style.maxHeight = 'min(var(--menu-height, 100dvh), 100dvh - 16px)'
    return placePanel(panel, trigger, { side: 'center' })
  }
  offset(trigger, panel)
}
function offset(trigger: HTMLElement, panel: HTMLElement) {
  const box = trigger.getBoundingClientRect()
  const above = box.top - 14
  const below = innerHeight - box.bottom - 14
  const up = preferTop(panel, above, below)
  panel.style.maxHeight = 'min(var(--menu-height, 100dvh), ' + Math.max(0, up ? above : below) + 'px)'
  placePanel(panel, trigger, { side: up ? 'top' : 'bottom', align: 0, gap: 6 })
}
function preferTop(panel: HTMLElement, above: number, below: number) {
  const height = menuList(panel).scrollHeight + 2
  const preferred = panel.dataset.side === 'top' ? above : below
  if (preferred >= height) return panel.dataset.side === 'top'
  return above > below
}
function label(trigger: HTMLElement, panel: HTMLElement) {
  trigger.dataset.kitMenuTrigger = ''
  ensureId(panel)
  trigger.id ||= panel.id + '-trigger'
  trigger.setAttribute('aria-controls', panel.id)
  if (!panel.hasAttribute('aria-label')) panel.setAttribute('aria-labelledby', trigger.id)
}
function ensureId(panel: HTMLElement) {
  panel.id ||= 'kit-' + crypto.randomUUID()
}

function hit(panel: HTMLElement, event: ClientPoint) {
  const target = document.elementFromPoint(event.clientX, event.clientY)
  return items(panel).find((item) => item.contains(target))
}
// WebKit light-dismisses an auto popover before delivering pointerup to its captured trigger.
function restore(panel: HTMLElement, open: (e: PointerEvent) => void, start: PointerEvent, context: boolean) {
  if (!context) return
  if (!panel.matches(':popover-open')) open(start)
}
function validPress(e: PointerEvent, button: number) {
  return e.isPrimary && e.button === button
}
function needsOpen(dragging: boolean, context: boolean) {
  return !dragging && !context
}
function dragSelect(
  trigger: HTMLElement,
  panel: HTMLElement,
  open: (event: PointerEvent) => void,
  signal: AbortSignal,
  context: boolean,
) {
  const motion = edgeMotion(menuList(panel), signal, (p) => focusItem(hit(panel, p)))
  const button = context ? 2 : 0
  let start: PointerEvent | undefined
  const state = { dragging: false }
  function begin(e: PointerEvent) {
    if (!validPress(e, button)) return
    start = e
    state.dragging = false
    trigger.setPointerCapture(e.pointerId)
    if (context) open(e)
  }
  function move(e: PointerEvent) {
    if (e.pointerId !== start?.pointerId) return
    continueDrag(e, start!)
  }
  function continueDrag(e: PointerEvent, first: PointerEvent) {
    if (Math.hypot(e.clientX - first.clientX, e.clientY - first.clientY) < 5) return
    if (needsOpen(state.dragging, context)) open(first)
    state.dragging = true
    motion.move(e)
    focusItem(hit(panel, e))
  }
  function end(e: PointerEvent) {
    if (e.pointerId !== start?.pointerId) return
    motion.stop()
    restore(panel, open, start!, context)
    start = undefined
    chooseAt(panel, e, state.dragging)
  }
  function cancel() {
    motion.stop()
    start = undefined
    if (state.dragging) panel.hidePopover()
    state.dragging = false
  }
  trigger.addEventListener('pointerdown', begin, { signal })
  trigger.addEventListener('pointermove', move, { signal })
  trigger.addEventListener('pointerup', end, { signal })
  trigger.addEventListener('pointercancel', cancel, { signal })
  swallowClick(trigger, signal, state)
}
function swallowClick(trigger: HTMLElement, signal: AbortSignal, state: { dragging: boolean }) {
  trigger.addEventListener(
    'click',
    (e) => {
      if (!state.dragging || !e.detail) return
      state.dragging = false
      e.preventDefault()
      e.stopImmediatePropagation()
    },
    { signal, capture: true },
  )
}

function chooseAt(panel: HTMLElement, e: PointerEvent, dragging: boolean) {
  if (!dragging) return
  hit(panel, e)?.click()
}
function focusItem(item?: HTMLElement | null) {
  item?.focus({ preventScroll: true })
}

function longPress(
  trigger: HTMLElement,
  panel: HTMLElement,
  open: (e: PointerEvent) => void,
  signal: AbortSignal,
) {
  let start: PointerEvent | undefined
  const motion = edgeMotion(menuList(panel), signal, (p) => focusItem(hit(panel, p)))
  const state = { held: false, dragged: false }
  let timer = 0
  function stop() {
    motion.stop()
    clearTimeout(timer)
    start = undefined
  }
  function reset() {
    stop()
    state.held = state.dragged = false
  }
  function begin(event: PointerEvent) {
    if (event.pointerType !== 'touch' || !event.isPrimary) return
    start = event
    timer = window.setTimeout(() => {
      state.held = true
      if (!panel.matches(':popover-open')) open(event)
    }, 500)
  }
  function move(event: PointerEvent) {
    if (!start || event.pointerId !== start.pointerId) return
    track(event, start)
  }
  function track(event: PointerEvent, first: PointerEvent) {
    if (Math.hypot(event.clientX - first.clientX, event.clientY - first.clientY) < 10) return
    if (!state.held) return reset()
    state.dragged = true
    motion.move(event)
    focusItem(hit(panel, event))
  }
  function end(event: PointerEvent) {
    if (state.held && start) finish(event, start)
    stop()
  }
  function finish(event: PointerEvent, first: PointerEvent) {
    restore(panel, open, first, true)
    if (state.dragged) hit(panel, event)?.click()
  }
  listenHold(trigger, signal, { reset, begin, move, end })
  suppressTouch(trigger, () => state.held, signal)
}
type Handlers = Record<'begin' | 'move' | 'end', (e: PointerEvent) => void> & { reset: () => void }
function listenHold(trigger: HTMLElement, signal: AbortSignal, { reset, begin, move, end }: Handlers) {
  document.addEventListener('pointerdown', reset, { capture: true, signal })
  trigger.addEventListener('pointerdown', begin, { signal })
  trigger.addEventListener('pointermove', move, { signal })
  trigger.addEventListener('pointerup', end, { signal })
  trigger.addEventListener('pointercancel', reset, { signal })
  window.addEventListener('blur', reset, { signal })
  signal.addEventListener('abort', reset)
}

function suppressTouch(trigger: HTMLElement, held: () => boolean, signal: AbortSignal) {
  // Let the page scroll normally until the hold has opened the menu.
  function prevent(event: TouchEvent) {
    if (held() && event.cancelable) event.preventDefault()
  }
  trigger.addEventListener('touchmove', prevent, { passive: false, signal })
  trigger.addEventListener('touchend', prevent, { passive: false, signal })
}
