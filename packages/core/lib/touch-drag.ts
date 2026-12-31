import { edgeMotion, type Point } from './scroll-edges'

type Gesture = {
  move: (point: Point) => void
  end: (point?: Point) => void
}
type Start = (target: Element, point: Point) => Gesture | undefined

function singleTouch(e: TouchEvent) {
  return (
    e.touches.length === 1 && !(e.target as Element).closest('input,textarea,select,[contenteditable=true]')
  )
}

// Leave a quick swipe to the browser. Only claim movement after a deliberate hold.
export function touchDrag(root: HTMLElement, signal: AbortSignal, start: Start, delay: () => number) {
  let first: Touch | undefined
  let drag: Gesture | undefined
  let timer = 0
  function cancel() {
    clearTimeout(timer)
    drag?.end()
    first = drag = undefined
  }
  function down(e: TouchEvent) {
    cancel()
    if (!singleTouch(e)) return
    const origin = (first = e.touches[0])
    function begin() {
      drag = start(e.target as Element, origin)
      drag?.move(origin)
    }
    const wait = delay()
    if (wait) timer = window.setTimeout(begin, wait)
    else begin()
  }
  function move(e: TouchEvent) {
    if (!drag) return pending(first, e.touches[0], cancel)
    if (!e.cancelable) return cancel()
    e.preventDefault()
    drag.move(e.touches[0])
  }
  function end(e: TouchEvent) {
    clearTimeout(timer)
    if (!drag) return
    e.preventDefault()
    const current = drag
    drag = first = undefined
    current.end(e.changedTouches[0])
  }
  root.addEventListener('touchstart', down, { signal, passive: true })
  root.addEventListener('touchmove', move, { signal, passive: false })
  root.addEventListener('touchend', end, { signal, passive: false })
  root.addEventListener('touchcancel', cancel, { signal })
  window.addEventListener('blur', cancel, { signal })
  signal.addEventListener('abort', cancel)
}

function pending(a: Point | undefined, b: Point, cancel: () => void) {
  if (a && Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY) > 6) cancel()
}

export function touchList(
  root: HTMLElement,
  signal: AbortSignal,
  selector: string,
  highlight: (item: HTMLElement) => void,
) {
  function row(point: Point) {
    const el = document.elementFromPoint(point.clientX, point.clientY)
    const item = (el ?? document.body).closest<HTMLElement>(selector)
    if (root.contains(item)) return item
  }
  function pointAt(point: Point) {
    const item = row(point)
    if (item) highlight(item)
  }
  const motion = edgeMotion(root, signal, pointAt)
  function start(target: Element) {
    if (!target.closest(selector)) return
    return {
      move(point: Point) {
        pointAt(point)
        motion.move(point)
      },
      end(point?: Point) {
        motion.stop()
        if (point) row(point)?.click()
      },
    }
  }
  touchDrag(root, signal, start, () => (root.scrollHeight > root.clientHeight ? 220 : 0))
}
