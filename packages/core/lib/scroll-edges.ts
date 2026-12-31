import './scroll-edges.css'
export const horizontal = (root: HTMLElement) =>
  root.matches('[data-turn-trail]:is([data-side=top],[data-side=bottom]),[data-axis=horizontal]')
export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(x, max))

export function setOffset(root: HTMLElement, value: number) {
  if (horizontal(root)) root.scrollLeft = value * direction(root)
  else root.scrollTop = value
}
export function axis(root: HTMLElement) {
  return horizontal(root)
    ? metrics(root.scrollLeft * direction(root), root.clientWidth, root.scrollWidth)
    : metrics(root.scrollTop, root.clientHeight, root.scrollHeight)
}
function metrics(offset: number, total: number, extent: number) {
  // Safari can report positions outside the scroll range during a touch drag.
  return { current: clamp(offset, 0, extent - total), total, extent }
}
export type Point = Pick<PointerEvent, 'clientX' | 'clientY'>
export function scrollEdges(root: HTMLElement, signal: AbortSignal) {
  const motion = edgeMotion(root, signal)
  physicalMotion(root, signal, motion.move)
  root.addEventListener('pointerleave', motion.stop, { signal })
  root.addEventListener('pointerdown', motion.stop, { signal })
  root.addEventListener('scroll', motion.fade, { signal, passive: true })
  return motion.fade
}

export function edgeMotion(root: HTMLElement, signal: AbortSignal, drag?: (point: Point) => void) {
  const speedAt = drag ? dragSpeed : edge
  let point: Point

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
    drag?.(point)
    if (speed) frame = requestAnimationFrame(tick)
  }
  function move(event: Point) {
    point = event
    const next = speedAt(root, event)
    if (!next) return stop()
    if (!speed) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    speed = next
  }
  root.addEventListener('wheel', stop, { signal, passive: true })
  window.addEventListener('blur', stop, { signal })
  signal.addEventListener('abort', stop)
  return { move, stop, fade }
}
// WebKit also sends pointer moves when a scrolled mark slides under a stationary cursor.
function hovering(e: PointerEvent) {
  return e.pointerType === 'mouse' && !e.buttons
}
function physicalMotion(root: HTMLElement, signal: AbortSignal, move: (e: PointerEvent) => void) {
  let last = ''
  function motion(event: PointerEvent) {
    if (!hovering(event)) return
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
export function wheel(root: HTMLElement, event: WheelEvent) {
  if (!horizontal(root)) return
  if (!verticalWheel(event)) return
  event.preventDefault()
  root.scrollLeft += direction(root) * event.deltaY * wheelUnit(root, event.deltaMode)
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
export function fadeLength(total: number) {
  return Math.min(32, total / 4)
}
function position(root: HTMLElement, event: Point, rect: DOMRect) {
  return horizontal(root) ? inlinePosition(root, event, rect) : event.clientY - rect.top
}
function dragSpeed(root: HTMLElement, event: Point) {
  const rect = root.getBoundingClientRect()
  const pos = position(root, event, rect)
  const { current, total, extent } = axis(root)
  const speed = velocity(pos, total, 420)
  const room = speed < 0 ? current : extent - total - current
  return room > 0.5 ? speed : 0
}
export function edge(root: HTMLElement, event: Point) {
  const rect = root.getBoundingClientRect()
  const pos = position(root, event, rect)
  const { total } = axis(root)
  if (outside(event, rect)) return 0

  if (!hoverMode(root)) return 0
  return allowed(root, velocity(pos, total, 96))
}
function allowed(root: HTMLElement, speed: number) {
  return canMove(root, speed) ? speed : 0
}
function hoverMode(root: HTMLElement) {
  return root.dataset.scrollMode !== 'buttons'
}
function velocity(pos: number, total: number, maximum: number) {
  const depth = clamp(1 - Math.min(pos, total - pos) / fadeLength(total), 0, 1)
  return Math.sign(pos - total / 2) * maximum * depth * depth
}
function outside(e: Point, r: DOMRect) {
  return !within(e.clientX, r.left, r.right) || !within(e.clientY, r.top, r.bottom)
}
function within(n: number, min: number, max: number) {
  return n >= min && n <= max
}

function direction(root: HTMLElement) {
  return root.matches(':dir(rtl)') ? -1 : 1
}
function inlinePosition(root: HTMLElement, event: Point, rect: DOMRect) {
  return direction(root) === 1 ? event.clientX - rect.left : rect.right - event.clientX
}
