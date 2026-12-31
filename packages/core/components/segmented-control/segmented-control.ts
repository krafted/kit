import '../../theme.css'
import { classes } from './segmented-control.gen'
import './segmented-control.gen.css'
import { glassClass } from '../glass/glass'
export function segmentClass(material: SegmentOptions['material']) {
  return material === 'glass' ? classes.root + ' ' + glassClass : classes.root
}
export { classes }
export type SegmentOptions = {
  material?: 'flat' | 'glass'
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}
type Item = HTMLButtonElement
function buttons(root: HTMLElement) {
  return [
    ...root.querySelectorAll<Item>(':scope > button[role=radio], :scope > kit-segment > button[role=radio]'),
  ]
}
function enabled(root: HTMLElement) {
  return buttons(root).filter((item) => !item.disabled)
}
function target(event: Event) {
  return (event.target as Element).closest<Item>('button[role=radio]:enabled')
}
const layers = { segment: 'data-highlight', preview: 'data-preview-segment' }
function paint(root: HTMLElement, item: Item | null | undefined, layer: keyof typeof layers) {
  const attr = layers[layer]
  if (!item?.offsetWidth) return root.removeAttribute(attr)
  const box = item.getBoundingClientRect()
  const x = box.left - root.getBoundingClientRect().left + root.scrollLeft - root.clientLeft
  root.style.setProperty('--' + layer + '-x', x + 'px')
  root.style.setProperty('--' + layer + '-scale', String(box.width / 64))
  root.setAttribute(attr, '')
}
function direction(root: HTMLElement) {
  return getComputedStyle(root).direction === 'rtl' ? -1 : 1
}
function adjacent(root: HTMLElement, event: KeyboardEvent) {
  const choices = enabled(root)
  const rtl = direction(root)
  const keys: Record<string, number> = { ArrowLeft: -rtl, ArrowRight: rtl, ArrowUp: -1, ArrowDown: 1 }
  if (event.key === 'Home') return choices[0]
  if (event.key === 'End') return choices.at(-1)
  const index = choices.indexOf(event.target as Item)
  return choices[(index + keys[event.key] + choices.length) % choices.length]
}
function focusTarget(root: HTMLElement, selected?: Item) {
  if (selected && !selected.disabled) return selected
  return enabled(root)[0]
}
function update(root: HTMLElement, value?: string) {
  const all = buttons(root)
  const selected = all.find((item) => item.value === value)
  const entry = focusTarget(root, selected)
  for (const item of all) {
    item.setAttribute('aria-checked', String(selected === item))
    item.tabIndex = item === entry ? 0 : -1
  }
  paint(root, selected, 'segment')
}
function observe(root: HTMLElement, refresh: () => void) {
  const resize = new ResizeObserver(refresh)
  const watch = () => {
    resize.disconnect()
    resize.observe(root)
    buttons(root).forEach((item) => resize.observe(item))
    refresh()
  }
  const observer = new MutationObserver(watch)
  observer.observe(root, {
    attributes: true,
    attributeFilter: ['data-default', 'data-value', 'disabled', 'value'],
    childList: true,
    subtree: true,
  })
  watch()
  return () => {
    resize.disconnect()
    observer.disconnect()
  }
}
function preview(root: HTMLElement, signal: AbortSignal) {
  let hovered: Item | null = null
  function refresh() {
    const eligible = hovered?.matches(':enabled[aria-checked=false]')
    paint(root, eligible ? hovered : undefined, 'preview')
  }
  function clear() {
    hovered = null
    refresh()
  }
  root.addEventListener(
    'pointerover',
    (event) => {
      if (event.pointerType === 'touch') return
      if (event.target === root) return
      hovered = target(event)
      refresh()
    },
    { signal },
  )
  root.addEventListener('pointerleave', clear, { signal })
  root.addEventListener('pointercancel', clear, { signal })
  return refresh
}
export function connectSegments(root: HTMLElement, change: (value: string) => void) {
  const events = new AbortController()
  const { signal } = events
  let value: string | undefined
  const current = () => root.dataset.value ?? value ?? root.dataset.default
  const refreshPreview = preview(root, signal)
  function refresh() {
    update(root, current())
    refreshPreview()
  }
  function choose(item: Item) {
    if (current() === item.value) return
    if (root.dataset.value === undefined) {
      value = item.value
      refresh()
    }
    change(item.value)
  }
  root.addEventListener(
    'click',
    (event) => {
      const item = target(event)
      if (item && !event.defaultPrevented) choose(item)
    },
    { signal },
  )
  root.addEventListener(
    'keydown',
    (event) => {
      if (event.defaultPrevented) return
      const item = adjacent(root, event)
      if (!item) return
      event.preventDefault()
      item.focus()
      choose(item)
    },
    { signal },
  )
  const release = observe(root, refresh)
  return () => {
    events.abort()
    release()
  }
}
