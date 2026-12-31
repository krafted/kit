// Use explicit names so a trigger can anchor more than one kind of popover.
type Target = HTMLElement | DOMRect
type Side = 'left' | 'right' | 'top' | 'bottom' | 'center' | 'point'
type Options = {
  side: Side
  gap?: number
  align?: number
  offset?: number
  edge?: number
  size?: { width: number; height: number }
}
type Axis = { fraction: number; shift: number }
type Binding = { node: HTMLElement; name: string; virtual: boolean; release: () => void }
const bindings = new WeakMap<HTMLElement, Binding>()

function proxy(panel: HTMLElement) {
  const node = panel.ownerDocument.createElement('span')
  node.ariaHidden = 'true'
  node.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;inset:auto;margin:0;padding:0;border:none'
  panel.ownerDocument.body.prepend(node)
  return node
}
export function releasePanel(panel: HTMLElement) {
  bindings.get(panel)?.release()
}
function binding(panel: HTMLElement, target: Target) {
  const previous = bindings.get(panel)
  if (!previous) return bind(panel, target)
  if (same(previous, target)) return previous
  previous.release()
  return bind(panel, target)
}
function same(previous: Binding, target: Target) {
  return target instanceof HTMLElement ? previous.node === target : previous.virtual
}
function bind(panel: HTMLElement, target: Target) {
  const virtual = !(target instanceof HTMLElement)
  const node = virtual ? proxy(panel) : target
  const name = '--kit-' + crypto.randomUUID()
  const restore = attach(node, name)
  // Named anchor() coordinates alone don't apply the trigger's scroll offset in Chromium.
  const priorAnchor = panel.style.getPropertyValue('position-anchor')
  if (!virtual) panel.style.setProperty('position-anchor', name)
  function release() {
    panel.removeEventListener('beforetoggle', closing)
    restore()
    if (!virtual) panel.style.setProperty('position-anchor', priorAnchor)
    if (virtual) node.remove()
    bindings.delete(panel)
  }
  function closing(e: ToggleEvent) {
    if (e.newState === 'closed') release()
  }
  panel.addEventListener('beforetoggle', closing)
  const record = { node, name, virtual, release }
  bindings.set(panel, record)
  return record
}
function attach(node: HTMLElement, name: string) {
  const original = node.style.getPropertyValue('anchor-name')
  const prior = getComputedStyle(node).getPropertyValue('anchor-name').trim()
  const names = prior && prior !== 'none' ? prior + ', ' + name : name
  node.style.setProperty('anchor-name', names)
  return () => {
    const current = node.style.getPropertyValue('anchor-name')
    if (current === names) node.style.setProperty('anchor-name', original)
    else
      node.style.setProperty(
        'anchor-name',
        current
          .split(/,\s*/)
          .filter((n) => n !== name)
          .join(', '),
      )
  }
}
function anchorName(panel: HTMLElement, target: Target) {
  if (!CSS.supports('left:anchor(--kit 50%, 0px)')) return
  const { node, name } = binding(panel, target)
  if (target instanceof DOMRect) {
    const { x, y, width, height } = target
    Object.assign(node.style, { left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px' })
  }
  return name
}
function axes(options: Options) {
  const { side, gap, align, offset } = { gap: 0, align: 0.5, offset: 0, ...options }
  const start = { fraction: 0, shift: 0 }
  const before = { fraction: 0, shift: -gap }
  const after = { fraction: 1, shift: gap }
  const cross = { fraction: align, shift: offset }
  return {
    x: { left: before, right: after, top: cross, bottom: cross, center: cross, point: start }[side],
    y: { top: before, bottom: after, left: cross, right: cross, center: cross, point: start }[side],
  }
}
function factor(side: Side, axis: Axis, first: Side, last: Side) {
  if (side === first) return 1
  return side === last ? 0 : axis.fraction
}
function inset(
  name: string | undefined,
  axis: Axis,
  pixel: number,
  shift: number,
  max: number,
  edge: number,
) {
  if (!name) return Math.max(edge, Math.min(pixel + shift, max - edge)) + 'px'
  const at = 'anchor(' + name + ' ' + axis.fraction * 100 + '%, ' + pixel + 'px)'
  return 'clamp(' + edge + 'px, ' + at + ' + ' + shift + 'px, ' + (max - edge) + 'px)'
}
export function placePanel(panel: HTMLElement, target: Target, options: Options) {
  const name = anchorName(panel, target)
  const rect = target instanceof HTMLElement ? target.getBoundingClientRect() : target
  const size = options.size ?? { width: panel.offsetWidth, height: panel.offsetHeight }
  position(panel, name, rect, options, size)
}
function position(
  panel: HTMLElement,
  name: string | undefined,
  rect: DOMRect,
  options: Options,
  size: { width: number; height: number },
) {
  const { side, edge = 8 } = options
  const { x, y } = axes(options)
  const dx = x.shift - factor(side, x, 'left', 'right') * size.width
  const dy = y.shift - factor(side, y, 'top', 'bottom') * size.height
  panel.style.left = inset(name, x, rect.left + x.fraction * rect.width, dx, innerWidth - size.width, edge)
  panel.style.top = inset(name, y, rect.top + y.fraction * rect.height, dy, innerHeight - size.height, edge)
}

export function panelOrigin(rect: DOMRect, left: number, top: number, width: number, height: number) {
  const x = Math.max(0, Math.min(width, rect.left + rect.width / 2 - left))
  const y = Math.max(0, Math.min(height, rect.top + rect.height / 2 - top))
  return x + 'px ' + y + 'px'
}
