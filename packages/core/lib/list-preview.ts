import { placePanel } from './anchor'
import { watchTouch, type Point } from './swipe-preview'

type Resolve = (target: Element) => HTMLElement | undefined | null
const lists = new Map<HTMLElement, Resolve>()
let watcher: AbortController | undefined
let preview: HTMLElement | undefined
let pointerEvents = ''

function dismiss() {
  if (!preview) return
  preview.hidePopover()
  preview.style.pointerEvents = pointerEvents
  preview = undefined
}

function show(card: HTMLElement, point: Point) {
  if (preview !== card) {
    dismiss()
    preview = card
    // A fast swipe can cross the previous frame’s card before it follows the finger.
    pointerEvents = card.style.pointerEvents
    card.style.pointerEvents = 'none'
    card.showPopover()
  }
  const side = point.y >= card.offsetHeight + 36 ? 'top' : 'bottom'
  placePanel(card, new DOMRect(point.x, point.y, 0, 0), { side, align: 0.5, gap: 28 })
}

function closest(target: EventTarget | null) {
  if (!(target instanceof Element)) return
  const list = target.closest<HTMLElement>('[data-tabs-list],[data-turn-trail]')
  if (!list) return
  return trigger(list, target)
}

function trigger(list: HTMLElement, target: Element) {
  const previewFor = lists.get(list)
  if (!previewFor) return
  // Starting anywhere inside the list reserves that gesture for tapping, scrolling or reordering.
  const card = previewFor(target)
  return { open: (point: Point) => (card ? show(card, point) : dismiss()) }
}

function remove(list: HTMLElement) {
  if (preview && list.contains(preview)) dismiss()
  lists.delete(list)
}

export function swipePreviews(list: HTMLElement, signal: AbortSignal, resolve: Resolve) {
  lists.set(list, resolve)
  watcher ??= watchTouch(closest, dismiss)
  signal.addEventListener('abort', () => {
    remove(list)
    if (!lists.size) {
      watcher?.abort()
      watcher = undefined
    }
  })
}
