import '../../theme.css'
import { classes } from './shimmer.gen'
import './shimmer.gen.css'
export { classes }

export type ShimmerOptions = { speed?: number }

// The mask contains one 96px band. Its center travels from -48px to width + 48px.
const band = 96
function speedOf(root: HTMLElement) {
  const speed = Number(root.dataset.shimmerSpeed ?? 120)
  return Number.isFinite(speed) ? Math.max(0, speed) : 120
}
function sweep(root: HTMLElement, width: number, speed: number) {
  const mask = root.querySelector<HTMLElement>(':scope > [data-shimmer-band]')!
  const text = mask.firstElementChild!
  const distance = width + band
  const half = distance / 2
  const timing: KeyframeAnimationOptions = {
    duration: (distance * 1000) / speed,
    iterations: Infinity,
    easing: 'linear',
    direction: root.matches(':dir(rtl)') ? 'reverse' : 'normal',
  }
  // Percentage padding changes WebKit's intrinsic width and retriggers ResizeObserver.
  mask.style.setProperty('--sweep-inset', half + 'px')
  root.setAttribute('data-shimmer-running', '')
  // Both transforms share the document timeline. The text cancels the mask's motion.
  const frames = [-half, half].map((x) => ({ transform: `translate3d(${x}px, 0, 0)` }))
  return [mask.animate(frames, timing), text.animate(frames.reverse(), timing)]
}
export function connectShimmer(root: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)')
  let animations: Animation[] = []
  let speed = 0
  let width = 0
  function stop() {
    animations.forEach((animation) => animation.cancel())
    animations = []
    root.removeAttribute('data-shimmer-running')
  }
  function resize() {
    const next = parseFloat(getComputedStyle(root).width)
    if (next === width) return
    width = next
    update()
  }
  function update() {
    const distance = (elapsed(animations[0]) * speed) / 1000
    stop()
    speed = speedOf(root)
    if (reduced.matches) return
    if (!(width * speed > 0)) return
    animations = sweep(root, width, speed)
    animations.forEach((animation) => {
      animation.currentTime = (distance * 1000) / speed
    })
  }
  // A reload can delay the first resize notification. Start independently and
  // keep mask writes outside resize delivery to avoid a feedback loop in WebKit.
  let frame = requestAnimationFrame(resize)
  const size = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(resize)
  })
  size.observe(root)
  const attrs = new MutationObserver(update)
  attrs.observe(root, { attributes: true, attributeFilter: ['data-shimmer-speed', 'dir'] })
  reduced.addEventListener('change', update)
  return () => {
    attrs.disconnect()
    size.disconnect()
    cancelAnimationFrame(frame)
    reduced.removeEventListener('change', update)
    stop()
  }
}
function elapsed(animation?: Animation) {
  if (!animation) return 0
  const duration = Number(animation.effect!.getTiming().duration)
  return Number(animation.currentTime) % duration
}
