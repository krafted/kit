import { reveal, snapshot } from './preview-motion'
import { placePanel } from './anchor'
import { watchTouch, type Point } from './swipe-preview'

type Resolve = (target: Element) => HTMLElement | undefined | null
const lists = new Map<HTMLElement, Resolve>()
let watcher: AbortController | undefined
export function previewCards() {
  let current: HTMLElement | undefined
  let animation: Animation | undefined
  function close() {
    if (!current) return
    delete current.dataset.swipe
    animation?.cancel()
    current.hidePopover()
    current = undefined
  }
  function show(card: HTMLElement, place: () => void) {
    if (current === card) return place()
    const from = current && snapshot(current)
    close()
    current = card
    card.showPopover()
    place()
    animation = reveal(card, from)
  }
  return { close, show, current: () => current }
}

const swiping = previewCards()
function show(card: HTMLElement, point: Point) {
  swiping.show(card, () => {
    const side = point.y >= card.offsetHeight + 36 ? 'top' : 'bottom'
    placePanel(card, new DOMRect(point.x, point.y, 0, 0), { side, align: 0.5, gap: 28 })
  })
  card.dataset.swipe = ''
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
  return { open: (point: Point) => (card ? show(card, point) : swiping.close()) }
}

function remove(list: HTMLElement) {
  if (list.contains(swiping.current() ?? null)) swiping.close()
  lists.delete(list)
}

export function swipePreviews(list: HTMLElement, signal: AbortSignal, resolve: Resolve) {
  lists.set(list, resolve)
  watcher ??= watchTouch(closest, swiping.close)
  signal.addEventListener('abort', () => {
    remove(list)
    if (!lists.size) {
      watcher?.abort()
      watcher = undefined
    }
  })
}
