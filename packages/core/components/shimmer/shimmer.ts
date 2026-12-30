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
  const duration = ((width + band) * 1000) / speed
  root.setAttribute('data-shimmer-running', '')
  return root.animate([{ maskPosition: '100% 0%' }, { maskPosition: '0% 0%' }], {
    duration,
    iterations: Infinity,
    easing: 'linear',
    direction: root.matches(':dir(rtl)') ? 'reverse' : 'normal',
  })
}
export function connectShimmer(root: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)')
  let animation: Animation | undefined
  let speed = 0
  function stop() {
    animation?.cancel()
    animation = undefined
    root.removeAttribute('data-shimmer-running')
  }
  function update() {
    const distance = (elapsed(animation) * speed) / 1000
    stop()
    speed = speedOf(root)
    if (reduced.matches) return
    const width = root.getBoundingClientRect().width
    if (width * speed <= 0) return
    animation = sweep(root, width, speed)
    animation.currentTime = (distance * 1000) / speed
  }
  const size = new ResizeObserver(update)
  size.observe(root)
  const attrs = new MutationObserver(update)
  attrs.observe(root, { attributes: true, attributeFilter: ['data-shimmer-speed', 'dir'] })
  reduced.addEventListener('change', update)
  return () => {
    attrs.disconnect()
    size.disconnect()
    reduced.removeEventListener('change', update)
    stop()
  }
}
function elapsed(animation?: Animation) {
  if (!animation) return 0
  const duration = Number(animation.effect!.getTiming().duration)
  return Number(animation.currentTime) % duration
}
