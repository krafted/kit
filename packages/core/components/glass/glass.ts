import '../../theme.css'
import { refraction, warmGlass } from '../../lib/refraction'
export { refraction as connectKnob } from '../../lib/refraction'
import { classes } from './glass.gen'
import './glass.gen.css'
export const glassClass = classes.surface + ' kit-glass'
export function glass(node: HTMLElement) {
  let release: (() => void) | undefined
  function apply() {
    release ??= connectGlass(node)
  }
  function reset() {
    release?.()
    release = undefined
  }
  return { apply, reset }
}
export function connectGlass(node: HTMLElement) {
  const image = node.parentElement?.querySelector<HTMLImageElement>(':scope > img[data-glass-source]')
  return refraction(node, image ?? 'dom')
}
function isPanel(panel: EventTarget | null): panel is HTMLElement {
  return panel instanceof HTMLElement && panel.matches('.kit-glass-panel')
}
export function glassPopovers(root: HTMLElement, signal: AbortSignal) {
  warmGlass()
  const active = new Map<HTMLElement, () => void>()
  function toggle(event: ToggleEvent) {
    const panel = event.target
    if (!isPanel(panel)) return
    release(panel)
    if (event.newState === 'open') start(panel, event)
  }
  function release(panel: HTMLElement) {
    active.get(panel)?.()
    active.delete(panel)
  }
  function start(panel: HTMLElement, event: ToggleEvent) {
    // Schedule the first texture before paint, after the opener has positioned the panel.
    const disconnect = connectGlass(panel)
    active.set(panel, disconnect)
    queueMicrotask(() => {
      if (event.defaultPrevented && active.get(panel) === disconnect) release(panel)
    })
  }
  root.addEventListener('beforetoggle', toggle, { capture: true, signal })
  signal.addEventListener('abort', () => active.forEach((release) => release()))
}
