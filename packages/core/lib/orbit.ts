// Each transform rotates the highlight around a corner center. Counter-rotation
// preserves its orientation. A straight section keeps the same angle at both ends.
export function orbitFrames(width: number, height: number, radius: number): Keyframe[] {
  const r = Math.min(width / 2, height / 2, radius)
  const x = width / 2 - r
  const y = height / 2 - r
  const arc = (Math.PI * r) / 2
  const perimeter = 4 * (x + y + arc)
  let distance = 0
  const frames: Keyframe[] = []
  function point(cx: number, cy: number, angle: number, length: number) {
    distance += length
    const transform = `translate3d(${cx}px,${cy}px,0) rotate(${angle}deg) translateY(${r}px) rotate(${-angle}deg)`
    frames.push({ transform, offset: Math.min(1, distance / perimeter) })
  }
  point(0, y, 0, 0)
  point(-x, y, 0, x)
  point(-x, y, 90, arc)
  point(-x, -y, 90, 2 * y)
  point(-x, -y, 180, arc)
  point(x, -y, 180, 2 * x)
  point(x, -y, 270, arc)
  point(x, y, 270, 2 * y)
  point(x, y, 360, arc)
  point(0, y, 360, x)
  return frames.filter((frame, i) => i === 0 || frame.offset !== frames[i - 1].offset)
}

function resizeOrbit({ target, contentRect: { width, height } }: ResizeObserverEntry) {
  const current = target.getAnimations().find((a) => a.id === 'ak-orbit')
  if (Math.min(width, height) <= 0) {
    current?.cancel()
    return
  }
  updateOrbit(target as HTMLElement, width, height, current)
}
function updateOrbit(light: HTMLElement, width: number, height: number, current?: Animation) {
  const radius = parseFloat(getComputedStyle(light).borderTopLeftRadius)
  const frames = orbitFrames(width, height, radius)
  light.style.setProperty('--ak-spread', Math.min(110, height - 3, width - 3) + 'px')
  // Replace the route in place so a resize never restarts the four-second cycle.
  if (current?.effect instanceof KeyframeEffect) current.effect.setKeyframes(frames)
  else light.animate(frames, { id: 'ak-orbit', duration: 4000, iterations: Infinity, easing: 'linear' })
}
export function observeOrbit(form: HTMLFormElement) {
  const observer = new ResizeObserver((entries) => entries.forEach(resizeOrbit))
  let light: Element | null = null
  function sync() {
    const next = form.querySelector('.ak-flare')
    if (light === next) return
    observer.disconnect()
    light = next
    if (light) observer.observe(light)
  }
  return { sync, disconnect: () => observer.disconnect() }
}
