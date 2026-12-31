import '../../theme.css'
import { refraction } from '../../lib/refraction'
export { refraction as connectKnob } from '../../lib/refraction'
import { classes } from './glass.gen'
import './glass.gen.css'
export const glassClass = classes.surface + ' kit-glass'
type Size = { width: number; height: number; radius?: number }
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
function lens(id: string, width: number, height: number, radius: number) {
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
      href: displacementMap({ width, height, radius }),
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
export function glass(tip: HTMLElement) {
  const id = 'kit-lens-' + ++serial
  let idle = 0,
    size = ''
  let layer: SVGElement | undefined
  // Build refraction only for a resting surface, outside the input and animation path.
  function reset() {
    if (idle) cancelIdleCallback(idle)
    size = ''
    tip.removeAttribute('data-refract')
    layer?.remove()
  }
  function apply() {
    const { offsetWidth: w, offsetHeight: h } = tip
    if (!w || !h) return reset()
    update(w, h)
  }
  function update(w: number, h: number) {
    if (size === w + 'x' + h) return
    reset()
    size = w + 'x' + h
    idle = requestIdleCallback(() => {
      layer = lens(id, w, h, parseFloat(getComputedStyle(tip).borderTopLeftRadius))
      document.body.append(layer)
      tip.style.setProperty('--glass-filter', 'url(#' + id + ')')
      tip.dataset.refract = ''
    })
  }
  return { reset, apply: supportsLens() && 'requestIdleCallback' in window ? apply : () => {} }
}

export function connectGlass(node: HTMLElement) {
  const image = node.parentElement?.querySelector<HTMLImageElement>(':scope > img[data-glass-source]')
  if (image) return refraction(node, image)
  const surface = glass(node)
  const observer = new ResizeObserver(surface.apply)
  observer.observe(node)
  return () => {
    observer.disconnect()
    surface.reset()
  }
}
export function glassPopovers(root: HTMLElement, signal: AbortSignal) {
  const active = new Map<HTMLElement, () => void>()
  function toggle(event: Event) {
    const panel = event.target
    if (!(panel instanceof HTMLElement) || !panel.matches('.kit-glass-panel')) return
    refresh(panel)
  }
  function refresh(panel: HTMLElement) {
    active.get(panel)?.()
    active.delete(panel)
    if (panel.matches(':popover-open')) active.set(panel, connectGlass(panel))
  }
  root.addEventListener('toggle', toggle, { capture: true, signal })
  signal.addEventListener('abort', () => active.forEach((release) => release()))
}
