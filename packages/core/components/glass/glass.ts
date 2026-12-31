import '../../theme.css'
import { refraction } from '../../lib/refraction'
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
