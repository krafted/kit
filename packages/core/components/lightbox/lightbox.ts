import { scrollEdges } from '../../lib/scroll-edges'
import { swipe } from '../../lib/lightbox-swipe'
import '../../theme.css'
import { ChevronLeft, ChevronRight, Minus, Plus, Play, X, type IconNode } from 'lucide'
import { mask } from '../../lib/icon-mask'
import { classes } from './lightbox.gen'
import './lightbox.gen.css'
export { classes }
export type MediaProps = { src: string; alt: string; kind?: 'image' | 'video'; poster?: string }
export function trigger({ src, alt, kind, poster }: MediaProps) {
  return {
    'data-lightbox-trigger': src,
    'data-kind': kind,
    'data-poster': poster,
    'aria-label': alt,
    'aria-haspopup': 'dialog' as const,
  }
}
type Point = { x: number; y: number }
const clamp = (value: number, max: number) => Math.min(max, Math.max(-max, value))
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function point(event: MouseEvent) {
  return { x: event.clientX, y: event.clientY }
}
function viewTransform(stage: HTMLElement, readout: HTMLElement) {
  let scale = 1,
    x = 0,
    y = 0
  function paint() {
    const media = stage.firstElementChild as HTMLElement
    if (!media) return
    x = clamp(x, Math.max(0, (media.offsetWidth * scale - stage.clientWidth) / 2))
    y = clamp(y, Math.max(0, (media.offsetHeight * scale - stage.clientHeight) / 2))
    media.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')'
    stage.toggleAttribute('data-zoomed', scale > 1)
    readout.textContent = Math.round(scale * 100) + '%'
    readout.setAttribute('aria-label', 'Reset zoom, currently ' + readout.textContent)
  }
  function zoom(factor: number, anchor?: Point) {
    const rect = stage.getBoundingClientRect()
    const next = Math.min(8, Math.max(1, scale * factor))
    const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    const at = anchor ?? center
    x += (at.x - center.x - x) * (1 - next / scale)
    y += (at.y - center.y - y) * (1 - next / scale)
    scale = next
    paint()
  }
  function pan(dx: number, dy: number) {
    x += dx
    y += dy
    paint()
  }
  return { zoom, pan, paint, reset: () => zoom(0), active: () => scale > 1 }
}
type View = ReturnType<typeof viewTransform>
function pair(points: Map<number, Point>) {
  const [a, b = a] = points.values()
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
}
function nativeVideo(e: PointerEvent, view: View) {
  if (!(e.target instanceof HTMLVideoElement) || view.active()) return false
  return useVideoControls(e, e.target)
}
function useVideoControls(e: PointerEvent, video: HTMLVideoElement) {
  return e.pointerType !== 'touch' || e.clientY > video.getBoundingClientRect().bottom - 54
}
function skipPointer(e: PointerEvent, view: View) {
  return e.button !== 0 || nativeVideo(e, view)
}
function wheelUnit(e: WheelEvent) {
  return e.deltaMode === 1 ? 16 : 1
}
function panOrPinch(view: View, prev: ReturnType<typeof pair>, now: ReturnType<typeof pair>) {
  if (now.distance !== prev.distance) view.zoom(now.distance / prev.distance, prev)
  view.pan(now.x - prev.x, now.y - prev.y)
}
function gestures(stage: HTMLElement, view: View, close: () => void, step: (by: number) => void) {
  const drag = swipe(stage, { close, step, zoomed: view.active, reduced })
  const points = new Map<number, Point>()
  stage.onpointerdown = (e) => {
    if (skipPointer(e, view)) return drag.reset()
    if (points.size) drag.reset()
    else drag.down(e)
    points.set(e.pointerId, point(e))
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  stage.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return
    if (drag.move(e)) {
      points.set(e.pointerId, point(e))
      return
    }
    const prev = pair(points)
    points.set(e.pointerId, point(e))
    const now = pair(points)
    panOrPinch(view, prev, now)
  }
  stage.onpointerup = (e) => {
    if (points.delete(e.pointerId)) drag.end(e)
  }
  stage.onlostpointercapture = (e) => {
    if (points.delete(e.pointerId)) drag.reset()
  }
  stage.onpointercancel = drag.reset
  stage.ondblclick = (e) => {
    if (e.target instanceof HTMLVideoElement) return
    view.zoom(view.active() ? 0 : 2, point(e))
  }
  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      const unit = wheelUnit(e)
      if (e.ctrlKey || e.metaKey) view.zoom(Math.exp(-e.deltaY * unit * 0.012), point(e))
      else view.pan(-e.deltaX * unit, -e.deltaY * unit)
    },
    { passive: false },
  )
  safariZoom(stage, view, points)
}
function safariZoom(stage: HTMLElement, view: View, points: Map<number, Point>) {
  let previous = 1
  stage.addEventListener('gesturestart', (event) => {
    event.preventDefault()
    previous = 1
  })
  stage.addEventListener('gesturechange', (event) => {
    event.preventDefault()
    if (points.size > 1) return
    const e = event as MouseEvent & { scale: number }
    view.zoom(e.scale / previous, point(e))
    previous = e.scale
  })
}
function control(label: string, icon: IconNode | null, run: () => void) {
  const button = document.createElement('button')
  button.type = 'button'
  button.setAttribute('aria-label', label)
  if (icon) button.style.setProperty('--lb-icon', mask(icon))
  button.onclick = run
  return button
}
function artwork(source: HTMLElement, small: boolean) {
  const src = source.dataset.lightboxTrigger!
  const label = source.getAttribute('aria-label')!
  if (source.dataset.kind === 'video') return movie(source, src, label, small)
  const img = new Image()
  img.alt = small ? '' : label
  img.draggable = false
  img.src = src
  return img
}
function frameUrl(src: string) {
  return src.includes('#') ? src : src + '#t=0.1'
}
function movie(source: HTMLElement, src: string, label: string, small: boolean) {
  const video = document.createElement('video')
  video.playsInline = true
  video.muted = small
  video.controls = !small
  video.preload = 'metadata'
  video.poster = source.dataset.poster ?? ''
  video.setAttribute('aria-label', label)
  video.src = small ? frameUrl(src) : src
  return video
}
function transition(media: HTMLElement, source: HTMLElement, closing: boolean) {
  if (reduced()) return
  return fly(media, source, closing)
}
function fly(media: HTMLElement, source: HTMLElement, closing: boolean) {
  const stage = media.parentElement!
  const released = getComputedStyle(stage).transform
  stage.style.transform = ''
  const a = source.getBoundingClientRect()
  const b = media.getBoundingClientRect()
  if (!(b.width * a.width)) return
  const dx = a.left + a.width / 2 - b.left - b.width / 2
  const dy = a.top + a.height / 2 - b.top - b.height / 2
  const scale = Math.min(a.width / b.width, a.height / b.height)
  return stage.animate(
    [
      { transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + scale + ')', opacity: 0.45 },
      { transform: released, opacity: 1 },
    ],
    closing
      ? { duration: 240, direction: 'reverse', easing: 'cubic-bezier(.7,0,.8,.35)' }
      : { duration: 270, easing: 'cubic-bezier(.2,.75,.25,1)' },
  )
}
function fade(media: HTMLElement, sliding: boolean) {
  if (!sliding && !reduced()) media.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 })
}
function reveal(
  stage: HTMLElement,
  media: HTMLImageElement | HTMLVideoElement,
  source: HTMLElement,
  initial: boolean,
) {
  const sliding = stage.querySelector('.lb-neighbor') !== null
  function ready() {
    if (media.parentElement !== stage) return
    media.onload = null
    media.style.visibility = ''
    if (initial) transition(media, source, false)
    else fade(media, sliding)
  }
  media.style.visibility = 'hidden'
  media.onload = ready
  media.onloadedmetadata = ready
  media.onerror = () => {
    if (media.parentElement === stage) stage.textContent = 'Unable to load this media.'
  }
  stage.replaceChildren(media)
}
function keyboard(dialog: HTMLDialogElement, view: View, step: (by: number) => void) {
  const actions: Record<string, () => void> = {
    ArrowLeft: () => step(-1),
    ArrowRight: () => step(1),
    '+': () => view.zoom(1.25),
    '=': () => view.zoom(1.25),
    '-': () => view.zoom(0.8),
    '0': view.reset,
  }
  dialog.onkeydown = (e) => {
    if (e.target instanceof HTMLVideoElement) return
    const run = actions[e.key]
    if (!run) return
    e.preventDefault()
    run()
  }
}
function chrome(dialog: HTMLDialogElement, close: () => void, step: (by: number) => void) {
  const toolbar = document.createElement('div')
  toolbar.className = 'lb-tools'
  const stage = document.createElement('div')
  stage.className = 'lb-stage'
  const strip = document.createElement('div')
  strip.className = 'lb-strip'
  const count = document.createElement('span')
  count.setAttribute('role', 'status')
  const dismiss = control('Close lightbox', X, close)
  dismiss.autofocus = true
  const reset = control('Reset zoom', null, () => view.reset())
  const view = viewTransform(stage, reset)
  const back = control('Previous media', ChevronLeft, () => step(-1))
  const next = control('Next media', ChevronRight, () => step(1))
  back.className = 'lb-back'
  next.className = 'lb-next'
  toolbar.append(
    count,
    control('Zoom out', Minus, () => view.zoom(0.8)),
    reset,
    control('Zoom in', Plus, () => view.zoom(1.25)),
    dismiss,
  )
  dialog.append(toolbar, stage, back, next, strip)
  gestures(stage, view, close, step)
  keyboard(dialog, view, step)
  stage.onclick = (e) => {
    if (e.target === stage && !view.active()) close()
  }
  dialog.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  return { stage, strip, count, view }
}
function after(animation: Animation | undefined, dispose: () => void) {
  if (animation) animation.finished.then(dispose, dispose)
  else dispose()
}
function stopPlayback(stage: HTMLElement) {
  stage.querySelector('video')?.pause()
}
function show(sources: HTMLElement[], origin: HTMLElement, label: string) {
  const dialog = document.createElement('dialog')
  dialog.className = 'kit-lightbox'
  dialog.setAttribute('aria-label', label)
  dialog.toggleAttribute('data-single', sources.length === 1)
  let current = sources.indexOf(origin)
  const { stage, strip, count, view } = chrome(dialog, close, (by) => select(current + by))
  const resize = new ResizeObserver(view.paint)
  function dispose() {
    if (!dialog.isConnected) return
    stopPlayback(stage)
    resize.disconnect()
    dialog.close()
    dialog.remove()
    dialog.replaceChildren()
    origin.focus({ preventScroll: true })
  }
  function close() {
    if (dialog.hasAttribute('data-closing')) return
    dialog.setAttribute('data-closing', '')
    const media = stage.firstElementChild as HTMLElement
    if (!media) return dispose()
    view.reset()
    const animation = transition(media, sources[current], true)
    after(animation, dispose)
  }
  function select(index: number, initial = false) {
    if (dialog.hasAttribute('data-closing')) return
    current = (index + sources.length) % sources.length
    const source = sources[current]
    stopPlayback(stage)
    const media = artwork(source, false)
    reveal(stage, media, source, initial)
    view.reset()
    count.textContent = current + 1 + ' / ' + sources.length
    mark(strip, current)
  }
  if (sources.length > 1) strip.append(...sources.map((source, i) => thumb(source, i, select)))
  document.body.append(dialog)
  dialog.showModal()
  resize.observe(stage)
  select(current, true)
  return dispose
}
function mark(strip: HTMLElement, current: number) {
  strip.querySelector('[aria-current]')?.removeAttribute('aria-current')
  const active = strip.children[current] as HTMLElement | undefined
  if (!active) return
  active.setAttribute('aria-current', 'true')
  active.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
function thumb(source: HTMLElement, i: number, select: (index: number) => void) {
  const button = control('Show ' + source.getAttribute('aria-label'), null, () => select(i))
  const media = artwork(source, true)
  media.setAttribute('aria-hidden', 'true')
  if (media instanceof HTMLVideoElement) button.style.setProperty('--lb-play', mask(Play))
  button.append(media)
  return button
}
function valid(button: HTMLElement | null, belongs: (node: HTMLElement) => boolean): button is HTMLElement {
  return !!button && belongs(button)
}
function observeStrip(root: HTMLElement) {
  if (!root.classList.contains('ak-attachments')) return () => {}
  root.dataset.axis = 'horizontal'
  const events = new AbortController()
  const fade = scrollEdges(root, events.signal)
  const resize = new ResizeObserver(fade)
  const changes = new MutationObserver(fade)
  resize.observe(root)
  changes.observe(root, { childList: true, subtree: true })
  fade()
  return () => {
    resize.disconnect()
    changes.disconnect()
    events.abort()
  }
}
export function connectLightbox(root: HTMLElement) {
  const release = observeStrip(root)
  let dispose = () => {}
  const label = () => root.getAttribute('aria-label') ?? 'Media viewer'
  root.setAttribute('data-lightbox', '')
  function open(e: MouseEvent) {
    if (e.defaultPrevented) return
    const button = (e.target as Element).closest<HTMLElement>('[data-lightbox-trigger]')
    const belongs = (node: HTMLElement) => node.closest('[data-lightbox]') === root
    if (!valid(button, belongs)) return
    const sources = Array.from(root.querySelectorAll<HTMLElement>('[data-lightbox-trigger]:not(:disabled)'))
    dispose()
    dispose = show(sources.filter(belongs), button, label())
  }
  root.addEventListener('click', open)
  return () => {
    dispose()
    release()
    root.removeEventListener('click', open)
  }
}
