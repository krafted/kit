import { classes } from './tooltip.gen'
import './tooltip.gen.css'
export { classes }
type Size = { width: number; height: number; radius?: number }
type Side = 'top' | 'bottom' | 'left' | 'right'
type Align = 'start' | 'center' | 'end'
type Point = { x: number; y: number }
export type TooltipOptions = { side?: Side; align?: Align; sideOffset?: number; alignOffset?: number }

function displacementMap({ width, height, radius: corner }: Size) {
  const radius = Math.min(corner ?? height / 2, height / 2)
  const inset = Math.min(6, height / 4)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="r" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#200000"/><stop offset="1" stop-color="#df0000"/></linearGradient><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#002000"/><stop offset="1" stop-color="#00df00"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="${inset / 1.5}"/></filter></defs><rect width="${width}" height="${height}" fill="#808000"/><rect width="${width}" height="${height}" rx="${radius}" fill="url(#r)"/><rect width="${width}" height="${height}" rx="${radius}" fill="url(#g)" style="mix-blend-mode:screen"/><rect x="${inset}" y="${inset}" width="${width - inset * 2}" height="${height - inset * 2}" rx="${Math.max(radius - inset, 0)}" fill="#808000" filter="url(#b)"/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function svg(tag: string, attributes: Record<string, string | number>) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, String(value))
  return el
}
function lens(id: string, width: number, height: number) {
  const layer = svg('svg', { width: 0, height: 0, 'aria-hidden': 'true' })
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none'
  const bounds = { x: 0, y: 0, width, height }
  const filter = svg('filter', {
    id,
    ...bounds,
    filterUnits: 'userSpaceOnUse',
    'color-interpolation-filters': 'sRGB',
  })
  filter.append(
    svg('feImage', {
      ...bounds,
      href: displacementMap({ width, height }),
      preserveAspectRatio: 'none',
      result: 'map',
    }),
  )
  const channels = [
    '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
    '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0',
    '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0',
  ]
  channels.forEach((values, i) => {
    filter.append(
      svg('feDisplacementMap', {
        in: 'SourceGraphic',
        in2: 'map',
        scale: -16 * (1 - i * 0.04),
        xChannelSelector: 'R',
        yChannelSelector: 'G',
      }),
    )
    filter.append(svg('feColorMatrix', { type: 'matrix', values: values + ' 0 0 0 1 0', result: 'c' + i }))
  })
  filter.append(
    svg('feBlend', { in: 'c0', in2: 'c1', mode: 'screen', result: 'rg' }),
    svg('feBlend', { in: 'rg', in2: 'c2', mode: 'screen' }),
  )
  layer.append(filter)
  return layer
}
let serial = 0
function supportsLens() {
  const nav = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }
  return nav.userAgentData?.brands.some((b) => b.brand === 'Chromium')
}
function glass(tip: HTMLElement) {
  const id = 'kit-lens-' + ++serial
  let idle = 0,
    size = ''
  let layer: SVGElement | undefined
  // Build refraction only for a resting tooltip, outside the input and animation path.
  function reset() {
    if (idle) cancelIdleCallback(idle)
    size = ''
    tip.removeAttribute('data-refract')
    layer?.remove()
  }
  function apply() {
    const { offsetWidth: w, offsetHeight: h } = tip
    if (size === w + 'x' + h) return
    reset()
    size = w + 'x' + h
    idle = requestIdleCallback(() => {
      layer = lens(id, w, h)
      document.body.append(layer)
      tip.style.setProperty('--tip-filter', 'url(#' + id + ')')
      tip.dataset.refract = ''
    })
  }
  return { reset, apply: supportsLens() && 'requestIdleCallback' in window ? apply : () => {} }
}
const reverse = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const
function limits(n: number, max: number) {
  return Math.max(8, Math.min(n, max - 8))
}
function placement(side: Side, anchor: DOMRect, popup: Size, gap: number) {
  const space = {
    left: anchor.left,
    right: innerWidth - anchor.right,
    top: anchor.top,
    bottom: innerHeight - anchor.bottom,
  }
  const required = { left: popup.width, right: popup.width, top: popup.height, bottom: popup.height }
  if (space[side] >= required[side] + gap + 8) return side
  const other = reverse[side]
  return space[side] >= space[other] ? side : other
}
function locate(tip: HTMLElement, anchor: DOMRect, gap: number, align: Align) {
  const width = tip.offsetWidth,
    height = tip.offsetHeight
  const side = placement((tip.dataset.side as Side) || 'top', anchor, { width, height }, gap)
  const ratio = { start: 0, center: 0.5, end: 1 }[align]
  const offset = Number(tip.dataset.alignOffset || 0)
  const x = anchor.left + (anchor.width - width) * ratio + offset
  const y = anchor.top + (anchor.height - height) * ratio + offset
  const horizontal = { left: anchor.left - width - gap, right: anchor.right + gap, top: x, bottom: x }
  const vertical = { top: anchor.top - height - gap, bottom: anchor.bottom + gap, left: y, right: y }
  tip.style.setProperty('--tip-x', limits(horizontal[side], innerWidth - width) + 'px')
  tip.style.setProperty('--tip-y', limits(vertical[side], innerHeight - height) + 'px')
  tip.style.setProperty('--tip-origin', reverse[side])
}
function alignment(tip: HTMLElement) {
  return (tip.dataset.align as Align) || 'center'
}
function position(tip: HTMLElement, trigger: HTMLElement, point?: Point) {
  if (point) return locate(tip, new DOMRect(point.x, point.y, 0, 0), 28, 'center')
  const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
  locate(tip, trigger.getBoundingClientRect(), Number(tip.dataset.sideOffset ?? 6) * scale, alignment(tip))
}

type Control = { open: (point?: Point) => void; close: () => void }
const triggers = new Map<Element, Control>()
let current: Control | undefined
let stop: AbortController | undefined
function closest(target: EventTarget | null) {
  if (!(target instanceof Element)) return
  const el = target.closest('[data-kit-tip-trigger]')
  if (el) return triggers.get(el)
}
function watchTouch() {
  const controller = new AbortController()
  const options = { signal: controller.signal, passive: true }
  let armed = false,
    frame = 0
  function end() {
    cancelAnimationFrame(frame)
    armed = false
    current?.close()
  }
  function move(touch: Touch) {
    const { clientX: x, clientY: y } = touch
    const target = closest(document.elementFromPoint(x, y))
    if (target) target.open({ x, y })
    else current?.close()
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

function describe(trigger: HTMLElement, tip: HTMLElement) {
  tip.id ||= 'kit-tooltip-' + ++serial
  const ids = () => (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
  const had = ids().includes(tip.id)
  if (!had) trigger.setAttribute('aria-describedby', [...ids(), tip.id].join(' '))
  return () => {
    if (had) return
    const rest = ids().filter((id) => id !== tip.id)
    if (rest.length) trigger.setAttribute('aria-describedby', rest.join(' '))
    else trigger.removeAttribute('aria-describedby')
  }
}
function listen(trigger: HTMLElement, c: Control, signal: AbortSignal) {
  trigger.dataset.kitTipTrigger = ''
  trigger.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'touch' && closest(e.target) === c) c.open()
    },
    { signal },
  )
  trigger.addEventListener(
    'focus',
    () => {
      // A menu may restore focus while its own popover is still closing.
      queueMicrotask(() => {
        if (!signal.aborted && trigger.matches(':focus-visible')) c.open()
      })
    },
    { signal },
  )
  trigger.addEventListener('blur', c.close, { signal })
  if (trigger.matches('[aria-haspopup],a')) trigger.addEventListener('pointerdown', c.close, { signal })
  triggers.set(trigger, c)
  stop ??= watchTouch()
  signal.addEventListener('abort', () => {
    delete trigger.dataset.kitTipTrigger
    triggers.delete(trigger)
    if (!triggers.size) {
      stop?.abort()
      stop = undefined
    }
  })
}
// Keep the hint readable as the pointer crosses the gap, without intercepting clicks.
function hoverBridge(trigger: HTMLElement, tip: HTMLElement, close: () => void, signal: AbortSignal) {
  let timer = 0
  function leave(event: PointerEvent) {
    if (event.pointerType === 'touch' || trigger.matches(':focus-visible')) return
    timer = window.setTimeout(close, 120)
    window.addEventListener('pointermove', track, { signal, passive: true })
  }
  function track(event: PointerEvent) {
    const rect = tip.getBoundingClientRect()
    if (inside(rect, event)) clearTimeout(timer)
    else if (inGap(rect, trigger.getBoundingClientRect(), event)) return
    else close()
  }
  function clear() {
    clearTimeout(timer)
    window.removeEventListener('pointermove', track)
  }
  trigger.addEventListener('pointerleave', leave, { signal })
  trigger.addEventListener('pointerenter', clear, { signal })
  signal.addEventListener('abort', clear)
}
function inside(r: DOMRect, e: PointerEvent) {
  const x = e.clientX - r.x,
    y = e.clientY - r.y
  return Math.min(x, y, r.width - x, r.height - y) >= 0
}
function inGap(a: DOMRect, b: DOMRect, e: PointerEvent) {
  const x = Math.min(a.left, b.left),
    y = Math.min(a.top, b.top)
  return inside(new DOMRect(x, y, Math.max(a.right, b.right) - x, Math.max(a.bottom, b.bottom) - y), e)
}
function whileOpen(trigger: HTMLElement, tip: HTMLElement, layout: () => void, close: () => void) {
  const controller = new AbortController()
  const { signal } = controller
  hoverBridge(trigger, tip, close, signal)
  const resize = new ResizeObserver(layout)
  resize.observe(trigger)
  resize.observe(tip)
  const observer = new MutationObserver(layout)
  observer.observe(tip, {
    attributes: true,
    attributeFilter: ['data-side', 'data-align', 'data-side-offset', 'data-align-offset'],
  })
  window.addEventListener('scroll', layout, { signal, passive: true, capture: true })
  window.addEventListener('resize', layout, { signal })
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') close()
    },
    { signal },
  )
  return () => {
    resize.disconnect()
    observer.disconnect()
    controller.abort()
  }
}
function bind(trigger: HTMLElement, tip: HTMLElement) {
  const controller = new AbortController()
  const effect = glass(tip)
  const restore = describe(trigger, tip)
  let point: Point | undefined
  let cleanup = () => {}
  function layout() {
    if (current !== control) return
    position(tip, trigger, point)
    if (!point) effect.apply()
  }
  function open(next?: Point) {
    point = next
    if (current !== control) {
      current?.close()
      current = control
      tip.showPopover()
      cleanup = whileOpen(trigger, tip, layout, close)
    }
    layout()
  }
  function close() {
    if (current !== control) return
    current = undefined
    cleanup()
    effect.reset()
    if (tip.matches(':popover-open')) tip.hidePopover()
  }
  const control = { open, close }
  listen(trigger, control, controller.signal)
  return () => {
    close()
    restore()
    controller.abort()
  }
}
export function connectTooltip(root: HTMLElement) {
  let release = () => {}
  function sync() {
    release()
    const tip = root.querySelector<HTMLElement>(':scope > [data-kit-tip]')
    if (!tip) return
    const trigger = tip.previousElementSibling
    if (trigger instanceof HTMLElement) release = bind(trigger, tip)
  }
  const observer = new MutationObserver(sync)
  observer.observe(root, { childList: true })
  sync()
  return () => {
    observer.disconnect()
    release()
  }
}
