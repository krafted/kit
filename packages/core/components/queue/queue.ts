import '../../theme.css'
import { GripVertical } from 'lucide'
import { mask } from '../../lib/icon-mask'
import { classes } from './queue.gen'
import './queue.gen.css'
export { classes }

export type QueueOptions = { onReorder: (from: number, to: number) => void }
export type AttachmentProps = { name: string; src?: string }
const handleIcon = mask(GripVertical)
export function thumbnail({ name, src }: AttachmentProps) {
  return {
    alt: name,
    src,
    class: classes.attachment,
    'data-queue-thumbnail': '',
    'data-queue-file': src ? undefined : name,
    draggable: false,
  }
}

// Load Pierre's sprite only when a non-image attachment is present.
async function loadFiles(root: HTMLElement) {
  const files = Array.from(root.querySelectorAll<HTMLImageElement>('img[data-queue-file]')).filter(
    (file) => file.dataset.queueLoaded !== file.dataset.queueFile || !file.hasAttribute('src'),
  )
  if (!files.length) return
  await resolveFiles(files)
}
async function resolveFiles(files: HTMLImageElement[]) {
  const { createFileTreeIconResolver, getBuiltInSpriteSheet } = await import('@pierre/trees')
  const resolver = createFileTreeIconResolver({ set: 'complete', colored: true })
  const sheet = getBuiltInSpriteSheet('complete')
  for (const file of files) {
    const filename = file.dataset.queueFile
    if (!filename) continue
    file.dataset.queueLoaded = filename
    const { name } = resolver.resolveIcon('file-tree-icon-file', filename)
    const start = sheet.indexOf('<symbol id="' + name + '"')
    const body = sheet.slice(sheet.indexOf('>', start) + 1, sheet.indexOf('</symbol>', start))
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" color="#829bbd">' + body + '</svg>'
    file.src = 'data:image/svg+xml,' + encodeURIComponent(svg)
  }
}

type Move = QueueOptions['onReorder']
const rows = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>(':scope > [data-queue-item]'))
function handle(event: Event) {
  return (event.target as Element).closest<HTMLButtonElement>('[data-queue-handle]')
}
function position(list: HTMLElement[], button: HTMLElement) {
  return list.indexOf(button.closest('[data-queue-item]')!)
}
function commit(root: HTMLElement, move: Move, from: number, to: number) {
  const items = rows(root)
  if (from === to || !items[to]) return
  move(from, to)
  const status = root.querySelector('[data-queue-status]')!
  status.textContent = 'Moved to position ' + (to + 1) + ' of ' + items.length
  // The host can batch its update into the next animation frame.
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      rows(root)[to]?.querySelector<HTMLButtonElement>('[data-queue-handle]')?.focus(),
    ),
  )
}
function controls(root: HTMLElement, move: Move, signal: AbortSignal) {
  let selected: HTMLElement | undefined
  function clear() {
    selected?.setAttribute('aria-pressed', 'false')
    selected = undefined
  }
  function select(button: HTMLElement) {
    if (!selected) {
      selected = button
      button.setAttribute('aria-pressed', 'true')
      root.querySelector('[data-queue-status]')!.textContent =
        'Choose another handle to move here, or press Escape to cancel.'
      return
    }
    const list = rows(root)
    const from = position(list, selected)
    clear()
    if (from >= 0) commit(root, move, from, position(list, button))
  }
  root.addEventListener(
    'click',
    (e) => {
      const button = handle(e)
      if (button) select(button)
      else clear()
    },
    { signal },
  )
  root.addEventListener(
    'keydown',
    (e) => {
      const button = handle(e)
      if (!button) return
      const step = ({ ArrowUp: -1, ArrowDown: 1 } as Record<string, number>)[e.key]
      if (!step) return
      e.preventDefault()
      clear()
      const from = position(rows(root), button)
      commit(root, move, from, from + step)
    },
    { signal },
  )
  escapeKey(root, clear, signal)
  return clear
}

function displaced(index: number, from: number, to: number) {
  if (index < Math.min(from, to) || index > Math.max(from, to)) return 0
  return Math.sign(from - to)
}
function place(list: HTMLElement[], from: number, delta: number) {
  const row = list[from]
  const height = row.offsetHeight
  const top = row.offsetTop + delta
  const bottom = top + height
  const target = list.filter((el, i) => {
    const middle = el.offsetTop + el.offsetHeight / 2
    return i < from ? middle < top : i > from && middle < bottom
  }).length
  const last = list[list.length - 1]
  const max = last.offsetTop + last.offsetHeight - height
  const y = Math.min(max, Math.max(list[0].offsetTop, top)) - row.offsetTop
  row.toggleAttribute('data-queue-ghost', true)
  list.forEach((el, i) => {
    const shift = displaced(i, from, target) * height
    el.style.translate = '0 ' + (i === from ? y : shift) + 'px'
  })
  return target
}

function follow(
  root: HTMLElement,
  list: HTMLElement[],
  from: number,
  start: PointerEvent,
  signal: AbortSignal,
) {
  const initial = root.scrollTop
  let frame = 0
  let pointer = start.clientY
  let to = from
  function tick() {
    const speed = edge(pointer, root.getBoundingClientRect())
    const before = root.scrollTop
    root.scrollTop += speed
    to = place(list, from, pointer - start.clientY + root.scrollTop - initial)
    if (root.scrollTop !== before) frame = requestAnimationFrame(tick)
  }
  function update(y: number) {
    pointer = y
    cancelAnimationFrame(frame)
    tick()
  }
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))
  return { update, target: () => to }
}
function drag(root: HTMLElement, button: HTMLElement, start: PointerEvent, move: Move, clear: () => void) {
  const list = rows(root)
  const from = position(list, button)
  const controller = new AbortController()
  const { signal } = controller
  const ghost = follow(root, list, from, start, signal)
  let dragging = false
  button.setPointerCapture(start.pointerId)
  function finish() {
    controller.abort()
    root.removeAttribute('data-queue-dragging')
    list[from].removeAttribute('data-queue-ghost')
    list.forEach((el) => el.style.removeProperty('translate'))
  }
  function update(e: PointerEvent) {
    const delta = e.clientY - start.clientY
    if (!dragging && Math.abs(delta) < 4) return
    dragging = true
    clear()
    root.setAttribute('data-queue-dragging', '')
    ghost.update(e.clientY)
  }
  button.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerId === start.pointerId) update(e)
    },
    { signal },
  )
  button.addEventListener(
    'pointerup',
    (e) => {
      if (dragging) ghost.update(e.clientY)
      finish()
      if (!dragging) return
      commit(root, move, from, ghost.target())
    },
    { signal },
  )
  button.addEventListener('lostpointercapture', finish, { signal })
  button.addEventListener('pointercancel', finish, { signal })
  escapeKey(window, finish, signal)
  return { finish, dragged: () => dragging }
}
function edge(y: number, rect: DOMRect) {
  if (y < rect.top + 18) return -8
  return y > rect.bottom - 18 ? 8 : 0
}
function primary(e: PointerEvent) {
  return e.isPrimary && e.button === 0
}
export function connectQueue(root: HTMLElement, move: Move) {
  root.style.setProperty('--queue-grip', handleIcon)
  const controller = new AbortController()
  const { signal } = controller
  let session: ReturnType<typeof drag> | undefined
  const end = () => session?.finish()
  const dragged = () => session?.dragged()
  const clear = controls(root, move, signal)
  root.addEventListener(
    'pointerdown',
    (e) => {
      if (!primary(e)) return
      end()
      const button = handle(e)
      session = button ? drag(root, button, e, move, clear) : undefined
    },
    { signal },
  )
  root.addEventListener(
    'click',
    (e) => {
      if (e.detail && dragged()) e.stopImmediatePropagation()
    },
    { signal, capture: true },
  )
  const files = observeFiles(root)
  return () => {
    session?.finish()
    controller.abort()
    files()
  }
}
export function observeFiles(root: HTMLElement) {
  const files = new MutationObserver(() => loadFiles(root))
  files.observe(root, { childList: true, subtree: true, attributeFilter: ['data-queue-file'] })
  loadFiles(root)
  return () => files.disconnect()
}
function escapeKey(node: Window | HTMLElement, cancel: () => void, signal: AbortSignal) {
  node.addEventListener(
    'keydown',
    (event) => {
      if ((event as KeyboardEvent).key === 'Escape') cancel()
    },
    { signal },
  )
}
