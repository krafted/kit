export type Point = { x: number; y: number }
type Trigger = { open: (point: Point) => void }

// Swipe in from outside a trigger. Direct taps and native scrolling stay untouched.
export function watchTouch(closest: (target: EventTarget | null) => Trigger | undefined, close: () => void) {
  const controller = new AbortController()
  const options = { signal: controller.signal, passive: true }
  let leave = 0
  let armed = false,
    frame = 0
  function end() {
    clearTimeout(leave)
    leave = 0
    cancelAnimationFrame(frame)
    armed = false
    close()
  }
  function move(touch: Touch) {
    const { clientX: x, clientY: y } = touch
    const target = closest(document.elementFromPoint(x, y))
    if (target) {
      clearTimeout(leave)
      leave = 0
      target.open({ x, y })
    } else if (!leave) leave = window.setTimeout(close, 100)
  }
  window.addEventListener(
    'touchstart',
    (e) => {
      end()
      armed = e.touches.length === 1 && !closest(e.target)
    },
    options,
  )
  window.addEventListener(
    'touchmove',
    (e) => {
      if (!armed) return
      if (e.touches.length !== 1) return end()
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => move(e.touches[0]))
    },
    options,
  )
  window.addEventListener('touchend', end, options)
  window.addEventListener('touchcancel', end, options)
  controller.signal.addEventListener('abort', end)
  return controller
}
