import '../../theme.css'
import { classes } from './crossfade.gen'
import './crossfade.gen.css'
export { classes }
export type CrossfadeOptions = { duration?: number }

// Some renderers reattach a ref before committing the next text node.
const labels = new WeakMap<HTMLElement, string>()
function timing(root: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) return 0
  return milliseconds(root.dataset.crossfadeDuration)
}
function milliseconds(value = '220') {
  const ms = Number(value)
  return Number.isFinite(ms) ? Math.max(0, ms) : 0
}

function transition(current: HTMLElement, text: string, duration: number) {
  if (!duration) return () => {}
  const previous = document.createElement('span')
  previous.dataset.crossfadePrevious = ''
  previous.setAttribute('aria-hidden', 'true')
  previous.textContent = text
  current.after(previous)
  const fadeOut = previous.animate({ opacity: [1, 0] }, { duration, fill: 'forwards' })
  const fadeIn = current.animate({ opacity: [0, 1] }, duration)
  function clear() {
    previous.remove()
    fadeOut.cancel()
    fadeIn.cancel()
  }
  fadeOut.onfinish = clear
  return clear
}

export function connectCrossfade(root: HTMLElement) {
  const current = root.querySelector<HTMLElement>(':scope > [data-crossfade-current]')!
  let clear = () => {}
  function update() {
    const text = current.textContent
    const before = labels.get(root)
    if (before === text) return
    labels.set(root, text)
    clear()
    if (before === undefined) return
    clear = transition(current, before, timing(root))
  }
  const observer = new MutationObserver(update)
  observer.observe(current, { characterData: true, childList: true, subtree: true })
  update()
  return () => {
    observer.disconnect()
    clear()
  }
}
