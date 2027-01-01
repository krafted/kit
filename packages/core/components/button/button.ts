import '../../theme.css'
import { classes } from './button.gen'
import './button.gen.css'
export type ButtonOptions = {
  material?: 'flat' | 'glass'
  variant?: 'ghost' | 'outline' | 'secondary' | 'primary' | 'destructive'
  shape?: 'circle' | 'squircle' | 'square' | 'rectangle' | 'pill'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
}
export function buttonVariants(props: ButtonOptions & { className?: string } = {}) {
  const { disabled, className } = props
  return [
    classes.base,
    classes[variantOf(props)],
    classes[shapeOf(props)],
    classes[sizeOf(props)],
    disabled && classes.disabled,
    materialClass(props),
    loadingClass(props),
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

export const variantOf = (p: ButtonOptions) => p.variant ?? 'primary'
const sizeOf = (p: ButtonOptions) => p.size ?? 'md'
const shapeOf = (p: ButtonOptions) => p.shape ?? 'rectangle'

function materialClass(p: ButtonOptions) {
  if (p.material !== 'glass') return
  return 'kit-button-glass kit-button-glass-' + variantOf(p)
}
function loadingClass(props: ButtonOptions) {
  return props.loading && 'kit-button-loading'
}
export function isBlocked(props: ButtonOptions) {
  return Boolean(props.disabled || props.loading)
}
export function busyProps(loading?: boolean) {
  return loading ? { 'aria-busy': true } : {}
}

// Some touch browsers defer :active until the synthetic click after release.
function press(event: PointerEvent) {
  if (event.pointerType !== 'touch' || !event.isPrimary) return
  trackPress(event.composedPath().find(isButton), event.pointerId)
}
function isButton(node: EventTarget): node is HTMLElement {
  return (
    node instanceof HTMLElement &&
    node.matches('[data-slot="button"]:not(:disabled,[aria-disabled=true],[inert])')
  )
}
function trackPress(button: HTMLElement | undefined, id: number) {
  if (!button) return
  const { dataset } = button
  const events = new AbortController()
  const options = { capture: true, passive: true, signal: events.signal }
  dataset.pressed = ''
  function clear() {
    delete dataset.pressed
    events.abort()
  }
  function end(event: PointerEvent) {
    if (event.pointerId === id) clear()
  }
  window.addEventListener('pointerup', end, options)
  window.addEventListener('pointercancel', end, options)
  window.addEventListener('blur', clear, options)
}
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', press, { capture: true, passive: true })
}
