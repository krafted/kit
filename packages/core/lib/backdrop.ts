type Area = { x: number; y: number; width: number; height: number }
type Scene = {
  ctx: CanvasRenderingContext2D
  lens: HTMLElement
  bounds: DOMRect
  remaining: number
  overlay: boolean
  done: boolean
}
function intersects(a: DOMRect, b: DOMRect) {
  return a.right > b.left && a.left < b.right && vertical(a, b)
}
function vertical(a: DOMRect, b: DOMRect) {
  return a.bottom > b.top && a.top < b.bottom
}
function text(scene: Scene, node: Text, style: CSSStyleDeclaration) {
  if (!node.data.trim()) return
  const range = document.createRange()
  range.selectNodeContents(node)
  const { ctx, bounds } = scene
  const rects = range.getClientRects()
  ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ')
  ctx.textBaseline = 'middle'
  ctx.fillStyle = style.color
  for (const r of Array.from(rects).filter((rect) => intersects(rect, bounds))) {
    const value = line(node, r, rects.length)
    ctx.fillText(value, r.x, r.y + r.height / 2, r.width)
  }
}
function line(node: Text, r: DOMRect, count: number) {
  const value = node.data.trim().replace(/\s+/g, ' ')
  if (count === 1) return value
  const range = document.createRange()
  range.selectNodeContents(node)
  const start = offset(range, node, r.top)
  return node.data.slice(start, offset(range, node, r.bottom)).trim()
}
function offset(range: Range, node: Text, y: number) {
  let low = 0,
    high = node.length
  while (low < high) {
    const mid = (low + high) >>> 1
    range.setStart(node, mid)
    range.setEnd(node, mid + 1)
    if (range.getBoundingClientRect().top < y - 0.5) low = mid + 1
    else high = mid
  }
  return low
}
function picture(ctx: CanvasRenderingContext2D, img: HTMLImageElement, r: Area, style: CSSStyleDeclaration) {
  const cover = style.objectFit === 'cover'
  const scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight)
  const w = cover ? scale * img.naturalWidth : r.width
  const h = cover ? scale * img.naturalHeight : r.height
  ctx.save()
  ctx.clip()
  ctx.drawImage(img, r.x + (r.width - w) / 2, r.y + (r.height - h) / 2, w, h)
  ctx.restore()
}
function box(scene: Scene, el: Element, r: DOMRect, s: CSSStyleDeclaration) {
  const { ctx } = scene
  ctx.globalAlpha *= Number(s.opacity)
  ctx.beginPath()
  ctx.roundRect(r.x, r.y, r.width, r.height, parseFloat(s.borderTopLeftRadius) || 0)
  ctx.fillStyle = s.backgroundColor
  ctx.fill()
  media(ctx, el, r, s)
  if (s.overflow !== 'visible') ctx.clip()
}
function media(ctx: CanvasRenderingContext2D, el: Element, r: DOMRect, s: CSSStyleDeclaration) {
  if (el instanceof HTMLImageElement) return image(ctx, el, r, s)
  if (el instanceof HTMLCanvasElement) ctx.drawImage(el, r.x, r.y, r.width, r.height)
}
function image(ctx: CanvasRenderingContext2D, el: HTMLImageElement, r: DOMRect, s: CSSStyleDeclaration) {
  if (el.naturalWidth) picture(ctx, el, r, s)
}
function unsupported(el: Element, style: CSSStyleDeclaration) {
  if (el.matches('video,iframe,object,embed')) return true
  return style.backgroundImage.includes('url(')
}
function skip(scene: Scene, el: Element) {
  if (el === scene.lens) {
    scene.done = !scene.overlay
    return true
  }
  return el.matches('script,style,noscript,template,.kit-refraction,[hidden]')
}
function visible(scene: Scene, el: Element, r: DOMRect) {
  return intersects(scene.bounds, r) || el.contains(scene.lens)
}
function check(scene: Scene, el: Element) {
  if (--scene.remaining < 0) throw Error('Backdrop too complex')
  return skip(scene, el)
}
function visit(scene: Scene, el: Element) {
  if (check(scene, el)) return
  const r = el.getBoundingClientRect()
  if (visible(scene, el, r)) return paint(scene, el, r, getComputedStyle(el))
  visitBoxless(scene, el)
}
// Slot and framework wrappers can have visible children without a box of their own.
function visitBoxless(scene: Scene, el: Element) {
  if (el.getClientRects().length) return
  const style = getComputedStyle(el)
  if (style.display === 'contents') children(scene, el, style)
}
function paint(scene: Scene, el: Element, r: DOMRect, s: CSSStyleDeclaration) {
  if (s.visibility !== 'visible') return
  if (unsupported(el, s)) throw Error('Use native backdrop')
  scene.ctx.save()
  box(scene, el, r, s)
  children(scene, el, s)
  scene.ctx.restore()
}
function children(scene: Scene, el: Element, s: CSSStyleDeclaration) {
  for (const child of el.childNodes) {
    if (scene.done) break
    childNode(scene, child, s)
  }
}
function childNode(scene: Scene, child: Node, s: CSSStyleDeclaration) {
  if (child instanceof Text) text(scene, child, s)
  if (child instanceof Element) visit(scene, child)
}
export function backdrop(lens: HTMLElement) {
  return (ctx: CanvasRenderingContext2D) => {
    const r = lens.getBoundingClientRect()
    const bounds = new DOMRect(r.x - r.width / 2, r.y - r.height / 2, r.width * 2, r.height * 2)
    const root = lens.closest('[data-glass-scene]') ?? document.body
    ctx.save()
    ctx.translate(-r.x - r.width / 2, -r.y - r.height / 2)
    ctx.fillStyle = getComputedStyle(document.documentElement).backgroundColor
    ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height)
    visit({ ctx, lens, bounds, remaining: 400, overlay: lens.matches(':popover-open'), done: false }, root)
    ctx.restore()
  }
}

function relevant(lens: HTMLElement, event: MutationRecord) {
  if (event.target === lens) return event.attributeName === 'class'
  if (lens.contains(event.target)) return false
  return !internal(event)
}
function internal(event: MutationRecord) {
  if (event.type !== 'childList') return false
  return [...event.addedNodes, ...event.removedNodes].every(
    (n) => n instanceof Element && n.classList.contains('kit-refraction'),
  )
}
// Keep a smaller texture while the scene scrolls, then restore the crisp rim.
export const scrolling = new WeakSet<HTMLElement>()
function watchScroll(node: HTMLElement, request: () => void, signal: AbortSignal) {
  let timer = 0
  function stop() {
    clearTimeout(timer)
    scrolling.delete(node)
  }
  function settle() {
    stop()
    request()
  }
  function scroll(event: Event) {
    if (node.contains(event.target as Node)) return
    clearTimeout(timer)
    scrolling.add(node)
    request()
    timer = window.setTimeout(settle, 120)
  }
  document.addEventListener('scroll', scroll, { capture: true, passive: true, signal })
  signal.addEventListener('abort', stop)
}
export function observeBackdrop(node: HTMLElement, request: () => void, signal: AbortSignal) {
  const scope = node.closest('[data-glass-scene]') ?? document.documentElement
  const changes = new MutationObserver((events) => {
    if (events.some((e) => relevant(node, e))) request()
  })
  changes.observe(scope, {
    attributes: true,
    childList: true,
    characterData: true,
    subtree: true,
    attributeFilter: ['class', 'style', 'data-theme', 'hidden'],
  })
  const options = { signal, capture: true }
  function invalidate(e: Event) {
    if (!node.contains(e.target as Node)) request()
  }
  watchScroll(node, request, signal)
  for (const name of ['load', 'transitionend', 'animationend', 'slotchange'])
    document.addEventListener(name, invalidate, options)
  window.addEventListener('resize', request, { signal })
  document.fonts.addEventListener('loadingdone', request, { signal })
  signal.addEventListener('abort', () => changes.disconnect())
}
