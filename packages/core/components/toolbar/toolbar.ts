import '../../theme.css'
import { glassClass } from '../glass/glass'
import { classes as base } from './toolbar.gen'
import './toolbar.gen.css'

export type ToolbarOptions = {
  orientation?: 'horizontal' | 'vertical'
  size?: 'compact' | 'default'
  material?: 'glass' | 'solid' | 'flat'
}
export const classes = {
  root: base.root + ' kit-toolbar',
  group: base.group + ' kit-toolbar-group',
  separator: base.separator + ' kit-toolbar-separator',
}
export function toolbarClass(material: ToolbarOptions['material']) {
  return (material ?? 'glass') === 'glass' ? classes.root + ' ' + glassClass : classes.root
}

export function toolbarAttrs({ orientation, material, size }: ToolbarOptions) {
  return { 'aria-orientation': orientation ?? 'horizontal', 'data-size': size, 'data-material': material }
}
const candidates = 'button, [role="button"], a[href]'
const nested =
  '[role="radiogroup"],[role="menu"],[role="tablist"],[popover],[role="slider"],[contenteditable]'
function owned(root: HTMLElement, el: HTMLElement) {
  if (root.contains(el.closest(nested))) return false
  return el.closest('[role="toolbar"]') === root
}
function enabled(el: HTMLElement) {
  return !el.closest(':disabled,[aria-disabled="true"],[hidden],[inert]')
}
function step(root: HTMLElement, key: string) {
  if (root.ariaOrientation === 'vertical')
    return ({ ArrowUp: -1, ArrowDown: 1 } as Record<string, number>)[key]
  const sign = getComputedStyle(root).direction === 'rtl' ? -1 : 1
  return ({ ArrowLeft: -sign, ArrowRight: sign } as Record<string, number>)[key]
}
function destination(root: HTMLElement, items: HTMLElement[], index: number, key: string) {
  if (key === 'Home') return items[0]
  if (key === 'End') return items.at(-1)
  return items[(index + step(root, key) + items.length) % items.length]
}
function modified(e: KeyboardEvent) {
  if (!['Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return true
  return [e.altKey, e.ctrlKey, e.metaKey, e.shiftKey, e.defaultPrevented, e.isComposing].some(Boolean)
}
function navigate(root: HTMLElement, actions: HTMLElement[], e: KeyboardEvent) {
  const items = actions.filter((item) => item.getClientRects().length)
  const index = items.indexOf(e.target as HTMLElement)
  if (index < 0) return
  const target = destination(root, items, index, e.key)
  if (!target) return
  e.preventDefault()
  target.focus()
}
function restore(el: HTMLElement, value: string | null) {
  if (value === null) el.removeAttribute('tabindex')
  else el.setAttribute('tabindex', value)
}
function collect(root: HTMLElement, original: Map<HTMLElement, string | null>) {
  const all = Array.from(root.querySelectorAll<HTMLElement>(candidates)).filter((el) => owned(root, el))
  prune(original, all)
  all.forEach((el) => {
    if (!original.has(el)) original.set(el, el.getAttribute('tabindex'))
  })
  return all.filter(enabled)
}
function prune(original: Map<HTMLElement, string | null>, all: HTMLElement[]) {
  for (const [el, value] of original) {
    if (all.includes(el)) continue
    restore(el, value)
    original.delete(el)
  }
}
export function connectToolbar(root: HTMLElement) {
  const original = new Map<HTMLElement, string | null>()
  let actions: HTMLElement[] = []
  let active: HTMLElement | undefined
  function sync() {
    actions = collect(root, original)
    active = actions.find((el) => el === active) ?? actions[0]
    original.forEach((_, el) => {
      el.tabIndex = el === active ? 0 : -1
    })
  }
  function focus(event: FocusEvent) {
    const item = event.target as HTMLElement
    if (!actions.includes(item)) return
    active = item
    sync()
  }
  const key = (event: KeyboardEvent) => {
    if (!modified(event)) navigate(root, actions, event)
  }
  const observer = new MutationObserver(sync)
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled', 'aria-disabled', 'hidden', 'inert', 'href', 'role'],
  })
  root.addEventListener('focusin', focus)
  root.addEventListener('keydown', key)
  sync()
  return () => {
    observer.disconnect()
    root.removeEventListener('focusin', focus)
    root.removeEventListener('keydown', key)
    original.forEach((value, el) => restore(el, value))
  }
}
