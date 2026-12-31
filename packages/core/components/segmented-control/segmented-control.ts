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
      if (root.hasAttribute('data-lifted')) return
      hovered = target(event)
      refresh()
    },
    { signal },
  )
  root.addEventListener('pointerdown', clear, { signal })
  root.addEventListener('pointerleave', clear, { signal })
  root.addEventListener('pointercancel', clear, { signal })
  return refresh
}
type Stop = { item: Item; left: number; width: number; center: number }
function stops(root: HTMLElement) {
  return enabled(root)
    .filter((item) => item.offsetWidth)
    .map((item) => {
      const { left, width } = item.getBoundingClientRect()
      return { item, left, width, center: left + width / 2 }
    })
    .sort((a, b) => a.left - b.left)
}
function nearest(track: Stop[], x: number) {
  return track.reduce((a, b) => (Math.abs(x - a.center) <= Math.abs(x - b.center) ? a : b))
}
function progress(a: Stop, b: Stop, x: number) {
  return a === b ? 0 : (x - a.center) / (b.center - a.center)
}
function follow(root: HTMLElement, track: Stop[], x: number) {
  const a = track.findLast((stop) => stop.center <= x) ?? track[0]
  const b = track.find((stop) => stop.center >= x) ?? track.at(-1)!
  const t = progress(a, b, x)
  const left = a.left + t * (b.left - a.left)
  const width = a.width + t * (b.width - a.width)
  root.style.setProperty('--slide-x', left - root.getBoundingClientRect().left - root.clientLeft + 'px')
  root.style.setProperty('--slide-scale', String(width / 64))
}
function capture(root: HTMLElement, event: PointerEvent) {
  if (event.isTrusted) root.setPointerCapture(event.pointerId)
  root.setAttribute('data-sliding', '')
}
function slide(root: HTMLElement, start: PointerEvent, choose: (item: Item) => void, signal: AbortSignal) {
  const track = stops(root)
  const first = track.find((stop) => stop.item === target(start))
  if (!first) return
  // Keep native clicks on the button until horizontal movement transfers capture to the track.
  if (start.isTrusted) (start.target as Element).setPointerCapture(start.pointerId)
  const listeners = new AbortController()
  const options = { signal: listeners.signal }
  const cleanup = () => {
    listeners.abort()
    signal.removeEventListener('abort', cleanup)
    root.removeAttribute('data-lifted')
    root.removeAttribute('data-sliding')
    root.style.removeProperty('--slide-x')
    root.style.removeProperty('--slide-scale')
  }
  function dragging(event: PointerEvent) {
    return root.hasAttribute('data-sliding') || Math.abs(event.clientX - start.clientX) >= 5
  }
  function move(event: PointerEvent) {
    if (event.pointerId !== start.pointerId) return
    if (!dragging(event)) return
    capture(root, event)
    follow(root, track, event.clientX)
  }
  function finish(event: PointerEvent) {
    if (event.pointerId !== start.pointerId) return
    const commit = root.hasAttribute('data-sliding')
    cleanup()
    if (commit) commitSlide(root, track, event.clientX, choose)
  }
  function cancel(event: PointerEvent) {
    if (event.pointerId === start.pointerId) cleanup()
  }
  follow(root, track, first.center)
  root.setAttribute('data-lifted', '')
  signal.addEventListener('abort', cleanup)
  root.addEventListener('pointermove', move, options)
  root.addEventListener('pointerup', finish, options)
  root.addEventListener('pointercancel', cancel, options)
  root.addEventListener(
    'lostpointercapture',
    (event) => {
      if (event.target === root || !root.hasAttribute('data-sliding')) cancel(event)
    },
    options,
  )
}
function hit(track: Stop[], x: number) {
  return track.find((stop) => x >= stop.left && x <= stop.left + stop.width) ?? nearest(track, x)
}
function commitSlide(root: HTMLElement, track: Stop[], x: number, choose: (item: Item) => void) {
  const { item } = hit(track, x)
  if (!enabled(root).includes(item)) return
  if (root.contains(document.activeElement)) item.focus({ preventScroll: true })
  choose(item)
}
function primaryPress(event: PointerEvent) {
  return event.isPrimary && event.button === 0 && !event.defaultPrevented
}
function connectSlide(root: HTMLElement, choose: (item: Item) => void, signal: AbortSignal) {
  root.addEventListener(
    'pointerdown',
    (event) => {
      if (!primaryPress(event)) return
      if (!root.hasAttribute('data-slideable')) return
      slide(root, event, choose, signal)
    },
    { signal },
  )
}
export function connectSegments(root: HTMLElement, change: (value: string) => void) {
  const events = new AbortController()
  const { signal } = events
  let value: string | undefined
  const current = () => root.dataset.value ?? value ?? root.dataset.default
  const refreshPreview = preview(root, signal)
  function refresh() {
    root.toggleAttribute('data-slideable', root.scrollWidth <= root.clientWidth)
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
  connectSlide(root, choose, signal)
  const release = observe(root, refresh)
  return () => {
    events.abort()
    release()
  }
}
