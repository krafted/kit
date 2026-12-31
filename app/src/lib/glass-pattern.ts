// Mirror the CSS gradients in the texture sampled by the draggable lens.
export function glassPattern(canvas: HTMLCanvasElement | null) {
  const ctx = canvas?.getContext('2d')
  if (!ctx) return
  return observe(ctx)
}
function observe(ctx: CanvasRenderingContext2D) {
  const draw = () => paint(ctx)
  const resize = new ResizeObserver(draw)
  resize.observe(ctx.canvas)
  const theme = new MutationObserver(draw)
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-light'] })
  draw()
  return () => {
    resize.disconnect()
    theme.disconnect()
  }
}
function paint(ctx: CanvasRenderingContext2D) {
  const { canvas } = ctx
  const card = canvas.getBoundingClientRect()
  if (card.width * card.height === 0) return
  const dpr = Math.min(devicePixelRatio, 3)
  canvas.width = Math.round(card.width * dpr)
  canvas.height = Math.round(card.height * dpr)
  const scheme = getComputedStyle(canvas).colorScheme
  const light = scheme === 'light'
  ctx.scale(dpr, dpr)
  ctx.fillStyle = light ? '#f4f6fb' : '#0b0c10'
  ctx.fillRect(0, 0, card.width, card.height)
  lines(ctx, card, light)
  glow(ctx, card)
  // Invalidate the cached lens texture when the site changes theme.
  canvas.dataset.theme = scheme
}
function glow(ctx: CanvasRenderingContext2D, card: DOMRect) {
  ctx.translate(card.width * 0.48, card.height * 0.5)
  ctx.scale(card.width * 0.66, card.height * 0.34)
  const wash = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  wash.addColorStop(0, '#628cea55')
  wash.addColorStop(1, '#628cea00')
  ctx.fillStyle = wash
  ctx.fillRect(-1, -1, 2, 2)
}
function lines(ctx: CanvasRenderingContext2D, card: DOMRect, light: boolean) {
  const width = card.width * 1.35
  const radius = Math.ceil((width * 1.25) / 9) * 9
  ctx.save()
  ctx.translate(card.width * 0.08, card.height * 1.6)
  ctx.scale(1, (card.height * 1.95) / width)
  const arcs = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
  for (let i = 9; i <= radius; i += 9) {
    arcs.addColorStop((i - 2) / radius, '#717a9600')
    arcs.addColorStop((i - 1) / radius, '#8491ab44')
    arcs.addColorStop(i / radius, light ? '#e9edf7' : '#12141a')
    arcs.addColorStop(i / radius, '#717a9600')
  }
  ctx.fillStyle = arcs
  ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius)
  ctx.restore()
}
