const keys: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}
function limit(value: number, space: number) {
  const edge = Math.max(0, space / 2 - 12)
  return Math.max(-edge, Math.min(value, edge))
}
export function dragGlass(stage: HTMLElement | null) {
  if (!stage) return
  let release: (() => void) | undefined
  let current: HTMLElement | null = null
  function sync() {
    const surface = stage!.querySelector<HTMLElement>('.glass-example')
    if (surface === current) return
    dispose(release)
    current = surface
    release = surface ? attach(stage!, surface) : undefined
  }
  sync()
  const observer = new MutationObserver(sync)
  observer.observe(stage, { childList: true, subtree: true })
  return () => {
    observer.disconnect()
    release?.()
  }
}
function dispose(fn?: () => void) {
  fn?.()
}
function attach(stage: HTMLElement, surface: HTMLElement) {
  const handle = surface.querySelector('button')!
  const events = new AbortController()
  const { signal } = events
  let x = 0,
    y = 0
  let drag: { id: number; dx: number; dy: number } | undefined
  function move(left: number, top: number) {
    x = limit(left, stage.clientWidth - surface.offsetWidth)
    y = limit(top, stage.clientHeight - surface.offsetHeight)
    surface.style.translate = x + 'px ' + y + 'px'
  }
  function start(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    drag = { id: e.pointerId, dx: e.clientX - x, dy: e.clientY - y }
    handle.setPointerCapture(e.pointerId)
  }
  function track(e: PointerEvent) {
    if (drag?.id === e.pointerId) move(e.clientX - drag.dx, e.clientY - drag.dy)
  }
  const bounds = new ResizeObserver(() => move(x, y))
  bounds.observe(stage)
  bounds.observe(surface)
  handle.addEventListener('pointerdown', start, { signal })
  handle.addEventListener('pointermove', track, { signal })
  handle.addEventListener(
    'lostpointercapture',
    () => {
      drag = undefined
    },
    { signal },
  )
  handle.addEventListener('keydown', (e) => step(e, x, y, move), { signal })
  handle.addEventListener(
    'click',
    (e) => {
      if (!e.detail) move(0, 0)
    },
    { signal },
  )
  return () => {
    bounds.disconnect()
    events.abort()
  }
}

function step(e: KeyboardEvent, x: number, y: number, move: (left: number, top: number) => void) {
  const delta = keys[e.key]
  if (!delta) return
  e.preventDefault()
  move(x + delta[0] * 12, y + delta[1] * 12)
}
