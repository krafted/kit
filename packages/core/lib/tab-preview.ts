import { placePanel } from './anchor'
import { watchTouch, type Point } from './swipe-preview'

const lists = new Set<HTMLElement>()
let watcher: AbortController | undefined
let preview: HTMLElement | undefined

function dismiss() {
  preview?.hidePopover()
  preview = undefined
}

function show(card: HTMLElement, point: Point) {
  if (preview !== card) {
    dismiss()
    preview = card
    card.showPopover()
  }
  const side = point.y >= card.offsetHeight + 36 ? 'top' : 'bottom'
  placePanel(card, new DOMRect(point.x, point.y, 0, 0), { side, align: 0.5, gap: 28 })
}

function previewFor(target: Element) {
  if (target.closest('[data-tabs-close],[data-tabs-scroll],[data-kit-tip-trigger]')) return
  const item = target.closest('[data-tabs-item]')
  return item?.querySelector<HTMLElement>('[data-tabs-preview]')
}

function registered(list: HTMLElement | null): list is HTMLElement {
  return !!list && lists.has(list) && !list.hasAttribute('data-dragging')
}

function closest(target: EventTarget | null) {
  if (!(target instanceof Element)) return
  const list = target.closest<HTMLElement>('[data-tabs-list]')
  if (!registered(list)) return
  // Starting anywhere inside the strip reserves that gesture for tapping, scrolling or reordering.
  const card = previewFor(target)
  return { open: (point: Point) => (card ? show(card, point) : dismiss()) }
}

function remove(list: HTMLElement) {
  if (preview && list.contains(preview)) dismiss()
  lists.delete(list)
}

export function swipePreviews(list: HTMLElement, signal: AbortSignal) {
  lists.add(list)
  watcher ??= watchTouch(closest, dismiss)
  signal.addEventListener('abort', () => {
    remove(list)
    if (!lists.size) {
      watcher?.abort()
      watcher = undefined
    }
  })
}
