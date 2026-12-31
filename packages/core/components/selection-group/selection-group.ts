import '../../theme.css'
import { placePanel, releasePanel } from '../../lib/anchor'
import { glassClass, glassPopovers } from '../glass/glass'
import { classes as base } from './selection-group.gen'
import './selection-group.gen.css'
export const classes = { ...base, toolbar: base.toolbar + ' ' + glassClass + ' kit-glass-panel' }

export type Side = 'top' | 'right' | 'bottom' | 'left'
export type Align = 'start' | 'center' | 'end'
export type Placement = { side?: Side; align?: Align }
export type ActionHandler = (text: string) => void
const selections = new WeakMap<HTMLElement, { text: string; close: () => void }>()
const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const

export function performAction(event: Pick<MouseEvent, 'currentTarget'>, action?: ActionHandler) {
  const toolbar = (event.currentTarget as Element).closest<HTMLElement>('[data-selection-toolbar]')!
  const selection = selections.get(toolbar)
  if (!selection) return
  selection.close()
  action?.(selection.text)
}

function read(toolbar: HTMLElement) {
  const selection = toolbar.ownerDocument.getSelection()
  if (!selection?.rangeCount) return
  return scoped(toolbar, selection.getRangeAt(0).cloneRange())
}
function scoped(toolbar: HTMLElement, range: Range) {
  const root = toolbar.closest('[data-selection-group]')
  if (!root?.contains(range.startContainer)) return
  return trimBoundary(root, toolbar, range)
}
// Triple-click can select through the hidden toolbar up to the next block.
// Clip only the cloned range, and reject selections containing text beyond it.
function trimBoundary(root: Element, toolbar: HTMLElement, range: Range) {
  if (range.intersectsNode(toolbar)) return clipEnd(range, toolbar, true)
  if (!root.contains(range.endContainer)) return clipEnd(range, root, false)
  return snapshot(range)
}
function clipEnd(range: Range, node: Element, before: boolean) {
  const tail = range.cloneRange()
  tail.setStartAfter(node)
  if (tail.toString().trim()) return
  if (before) range.setEndBefore(node)
  else range.setEnd(node, node.childNodes.length)
  // Frameworks can insert whitespace between a paragraph and the toolbar.
  return snapshot(range, range.toString().trimEnd())
}
function snapshot(range: Range, text = range.toString()) {
  if (text.trim()) return { text, range }
}
type Snapshot = NonNullable<ReturnType<typeof snapshot>>

export function connectSelection(toolbar: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  glassPopovers(toolbar, signal)
  const doc = toolbar.ownerDocument
  let active: Snapshot | undefined
  let frame = 0
  function close() {
    active = undefined
    selections.delete(toolbar)
    if (toolbar.matches(':popover-open')) toolbar.hidePopover()
    releasePanel(toolbar)
  }
  function layout() {
    if (!active) return
    if (!place(toolbar, active.range)) close()
  }
  function schedule() {
    if (!active) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(layout)
  }
  function update() {
    if (toolbar.matches(':focus-within')) return
    active = read(toolbar)
    if (!active) return close()
    selections.set(toolbar, { text: active.text, close: dismiss })
    open(toolbar)
    rove(toolbar)
    layout()
  }
  watchSelection(toolbar, update, signal)
  doc.addEventListener('scroll', schedule, { signal, capture: true, passive: true })
  window.addEventListener('resize', schedule, { signal })
  const resize = new ResizeObserver(schedule)
  resize.observe(toolbar)
  const attrs = new MutationObserver(schedule)
  attrs.observe(toolbar, { attributes: true, attributeFilter: ['data-side', 'data-align'] })
  const dismiss = interactions(toolbar, signal, close)
  queueMicrotask(() => {
    if (!signal.aborted) update()
  })
  return () => {
    controller.abort()
    cancelAnimationFrame(frame)
    resize.disconnect()
    attrs.disconnect()
    close()
  }
}

// Let the native text magnifier finish before placing actions by the selection.
function watchSelection(toolbar: HTMLElement, update: () => void, signal: AbortSignal) {
  const group = toolbar.closest<HTMLElement>('[data-selection-group]')!
  let touching = false
  let pending = false
  function change() {
    if (touching) pending = true
    else update()
  }
  function begin(event: TouchEvent) {
    touching = !toolbar.contains(event.target as Node)
  }
  function finish(event: TouchEvent) {
    if (event.touches.length) return
    touching = false
    if (pending) update()
    pending = false
  }
  const options = { passive: true, signal }
  group.addEventListener('touchstart', begin, options)
  group.addEventListener('touchend', finish, options)
  group.addEventListener('touchcancel', finish, options)
  toolbar.ownerDocument.addEventListener('selectionchange', change, { signal })
}

function open(toolbar: HTMLElement) {
  if (!toolbar.matches(':popover-open')) toolbar.showPopover()
}
function interactions(toolbar: HTMLElement, signal: AbortSignal, close: () => void) {
  const doc = toolbar.ownerDocument
  let previous: HTMLElement | null = null
  function dismiss() {
    const restore = toolbar.matches(':focus-within')
    close()
    if (restore) previous?.focus({ preventScroll: true })
    previous = null
  }
  function keys(event: KeyboardEvent) {
    if (event.key === 'Escape') return dismiss()
    if (shortcut(event)) enter(event)
  }
  function enter(event: KeyboardEvent) {
    event.preventDefault()
    previous = doc.activeElement as HTMLElement
    rove(toolbar)?.focus({ preventScroll: true })
  }
  doc.addEventListener(
    'keydown',
    (e) => {
      if (selections.has(toolbar)) keys(e)
    },
    { signal },
  )
  doc.addEventListener(
    'pointerdown',
    (e) => {
      if (!toolbar.contains(e.target as Node)) close()
    },
    { signal, capture: true },
  )
  toolbar.addEventListener('mousedown', (event) => event.preventDefault(), { signal })
  toolbar.addEventListener('keydown', (e) => navigate(e, toolbar), { signal })
  toolbar.addEventListener(
    'focusout',
    (e) => {
      if (!toolbar.contains(e.relatedTarget as Node)) close()
    },
    { signal },
  )
  return dismiss
}
function shortcut(event: KeyboardEvent) {
  return event.altKey && event.key === 'F10'
}
function buttons(toolbar: HTMLElement) {
  return Array.from(toolbar.querySelectorAll<HTMLButtonElement>('button:enabled:not([aria-disabled=true])'))
}
function rove(toolbar: HTMLElement, index = 0) {
  const items = buttons(toolbar)
  items.forEach((item, i) => {
    item.tabIndex = i === index ? 0 : -1
  })
  return items[index]
}
function direction(toolbar: HTMLElement) {
  return toolbar.matches(':dir(rtl)') ? -1 : 1
}
function navigate(event: KeyboardEvent, toolbar: HTMLElement) {
  const items = buttons(toolbar)
  const i = items.indexOf(event.target as HTMLButtonElement)
  const step = direction(toolbar)
  const next: Record<string, number> = {
    Home: 0,
    End: items.length - 1,
    ArrowLeft: i - step,
    ArrowRight: i + step,
  }
  if (!Object.hasOwn(next, event.key)) return
  event.preventDefault()
  rove(toolbar, (next[event.key] + items.length) % items.length)?.focus({ preventScroll: true })
}
function place(toolbar: HTMLElement, range: Range) {
  const rect = range.getBoundingClientRect()
  if (!visible(rect)) return false
  toolbar.toggleAttribute('data-overflow', toolbar.scrollWidth > toolbar.clientWidth)
  position(toolbar, rect)
  return true
}
function position(toolbar: HTMLElement, rect: DOMRect) {
  const width = toolbar.offsetWidth
  const height = toolbar.offsetHeight
  const side = chooseSide(toolbar, rect, width, height)
  const align = toolbar.dataset.align as Align
  const gap = 10
  const cross = alignment(align, side, toolbar)
  placePanel(toolbar, rect, { side, gap, align: cross })
  toolbar.style.transformOrigin = origin(rect, toolbar.offsetLeft, toolbar.offsetTop, width, height)
  toolbar.dataset.placement = side
}
function visible(r: DOMRect) {
  return overlaps(r.left, r.right, innerWidth) && overlaps(r.top, r.bottom, innerHeight)
}
function overlaps(start: number, end: number, limit: number) {
  return end > 0 && start < limit
}
function alignment(align: Align, side: Side, toolbar: HTMLElement) {
  const offset = { start: 0, center: 0.5, end: 1 }[align] ?? 0.5
  return reversed(side, toolbar) ? 1 - offset : offset
}
function reversed(side: Side, toolbar: HTMLElement) {
  return ['top', 'bottom'].includes(side) && direction(toolbar) < 0
}
function chooseSide(toolbar: HTMLElement, r: DOMRect, w: number, h: number): Side {
  const preferred = (toolbar.dataset.side || 'top') as Side
  const room = {
    top: r.top - h,
    bottom: innerHeight - r.bottom - h,
    left: r.left - w,
    right: innerWidth - r.right - w,
  }
  const choices: Side[] = [preferred, opposite[preferred], 'top', 'bottom', 'left', 'right']
  const fit = choices.find((side) => room[side] >= 18)
  return fit ?? choices.sort((a, b) => room[b] - room[a])[0]
}
function origin(rect: DOMRect, left: number, top: number, width: number, height: number) {
  const x = Math.max(0, Math.min(width, rect.left + rect.width / 2 - left))
  const y = Math.max(0, Math.min(height, rect.top + rect.height / 2 - top))
  return x + 'px ' + y + 'px'
}
