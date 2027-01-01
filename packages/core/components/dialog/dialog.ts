import '../../theme.css'
import './dialog.gen.css'
export { classes } from './dialog.gen'

export type DialogOptions = {
  size?: 'sm' | 'md' | 'lg' | 'full' | 'auto'
  presentation?: 'auto' | 'modal' | 'sheet'
  closeOnOutsideClick?: boolean
}
export function dialogAttrs(options: DialogOptions) {
  return {
    'data-dialog': '',
    'data-size': options.size ?? 'md',
    'data-presentation': options.presentation ?? 'auto',
    'data-outside': String(options.closeOnOutsideClick !== false),
  }
}
let serial = 0
function identify(el: HTMLElement) {
  return (el.id ||= 'kit-dialog-' + ++serial)
}
function part<T extends HTMLElement>(root: HTMLElement, selector: string) {
  return [...root.querySelectorAll<T>(selector)].find((el) => el.closest('[data-dialog]') === root)
}
function describe(root: HTMLElement, panel: HTMLDialogElement) {
  const title = part(root, '[data-dialog-title]')
  const description = part(root, '[data-dialog-description]')
  if (title) panel.setAttribute('aria-labelledby', identify(title))
  if (description) panel.setAttribute('aria-describedby', identify(description))
}
function outside(panel: HTMLDialogElement, event: MouseEvent) {
  if (event.target !== panel) return false
  const { left, right, top, bottom } = panel.getBoundingClientRect()
  return !inside(event.clientX, left, right) || !inside(event.clientY, top, bottom)
}
function inside(value: number, min: number, max: number) {
  return value >= min && value <= max
}
function dismissOutside(root: HTMLElement, panel: HTMLDialogElement) {
  if (root.dataset.outside !== 'false') requestDismiss(panel)
}
function backdrop(root: HTMLElement, panel: HTMLDialogElement, signal: AbortSignal) {
  let started = false
  panel.addEventListener(
    'pointerdown',
    (event) => {
      started = event.button === 0 && outside(panel, event)
    },
    { signal },
  )
  panel.addEventListener(
    'click',
    (event) => {
      const dismiss = started ? outside(panel, event) : false
      started = false
      if (dismiss) dismissOutside(root, panel)
    },
    { signal },
  )
}
function viewport(panel: HTMLDialogElement, signal: AbortSignal) {
  const screen = window.visualViewport
  if (!screen) return
  const update = () => {
    if (!panel.open || screen.scale !== 1) return
    panel.style.setProperty('--dialog-height', screen.height + 'px')
    panel.style.setProperty('--dialog-top', screen.offsetTop + 'px')
  }
  screen.addEventListener('resize', update, { signal })
  screen.addEventListener('scroll', update, { signal })
  return update
}
function pull(panel: HTMLDialogElement, distance: number) {
  panel.dataset.dragging = ''
  panel.style.setProperty('--dialog-drag', distance + 'px')
  panel.style.setProperty('--dialog-dim', String(Math.max(0, 1 - distance / panel.offsetHeight)))
}
function resetSheet(panel: HTMLDialogElement) {
  delete panel.dataset.dragging
  panel.style.removeProperty('--dialog-drag')
  panel.style.removeProperty('--dialog-dim')
}
function scrollable(target: Element, panel: HTMLDialogElement): boolean {
  if (target.scrollTop > 0) return true
  if (target === panel) return false
  return scrollable(target.parentElement!, panel)
}
function canPull(e: TouchEvent, panel: HTMLDialogElement) {
  const target = e.target as Element
  if (target.closest('button,a,input,textarea,select,[contenteditable],[data-dialog-grip],[data-no-drag]'))
    return false
  return target.closest('dialog') === panel && !scrollable(target, panel)
}
function singleTouch(e: TouchEvent, grip: HTMLElement) {
  return e.touches.length === 1 && grip.offsetHeight > 0
}
function pullBody(panel: HTMLDialogElement, grip: HTMLElement, signal: AbortSignal) {
  let start: Touch | undefined
  let time = 0
  function cancel() {
    if (!start) return
    start = undefined
    resetSheet(panel)
  }
  panel.addEventListener(
    'touchstart',
    (e) => {
      cancel()
      if (!singleTouch(e, grip)) return
      if (!canPull(e, panel)) return
      start = e.touches[0]
      time = e.timeStamp
    },
    { passive: true, signal },
  )
  panel.addEventListener(
    'touchmove',
    (e) => {
      if (!start) return
      const point = e.touches[0]
      const distance = point.clientY - start.clientY
      if (!canContinue(panel, e, distance, point.clientX - start.clientX)) return cancel()
      e.preventDefault()
      pull(panel, Math.max(0, distance))
    },
    { passive: false, signal },
  )
  panel.addEventListener(
    'touchend',
    (e) => {
      if (!start || !panel.hasAttribute('data-dragging')) return cancel()
      const dy = e.changedTouches[0].clientY - start.clientY
      releaseSheet(panel, dy, dy / Math.max(1, e.timeStamp - time))
      cancel()
    },
    { signal },
  )
  panel.addEventListener('touchcancel', cancel, { signal })
  panel.addEventListener('close', cancel, { signal })
}
function canContinue(panel: HTMLElement, e: TouchEvent, dy: number, dx: number) {
  if (!e.cancelable) return false
  return panel.hasAttribute('data-dragging') || dy > Math.abs(dx)
}
function sheet(panel: HTMLDialogElement, signal: AbortSignal) {
  const grip = panel.querySelector<HTMLElement>('[data-dialog-grip]')!
  pullBody(panel, grip, signal)
  let drag: { id: number; y: number; time: number } | undefined
  function reset() {
    drag = undefined
    resetSheet(panel)
  }
  grip.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary || e.button !== 0) return
      grip.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, y: e.clientY, time: e.timeStamp }
      panel.dataset.dragging = ''
    },
    { signal },
  )
  grip.addEventListener(
    'pointermove',
    (e) => {
      if (!drag) return
      if (drag.id !== e.pointerId) return
      const distance = Math.max(0, e.clientY - drag.y)
      pull(panel, distance)
    },
    { signal },
  )
  grip.addEventListener(
    'pointerup',
    (e) => {
      if (!drag) return
      if (drag.id !== e.pointerId) return
      const dy = e.clientY - drag.y
      const speed = dy / Math.max(1, e.timeStamp - drag.time)
      releaseSheet(panel, dy, speed)
      reset()
    },
    { signal },
  )
  grip.addEventListener('lostpointercapture', reset, { signal })
  grip.addEventListener('pointercancel', reset, { signal })
  panel.addEventListener('close', reset, { signal })
}
function releaseSheet(panel: HTMLDialogElement, dy: number, speed: number) {
  if (shouldClose(dy, speed, panel.offsetHeight)) requestDismiss(panel)
}
function requestDismiss(panel: HTMLDialogElement) {
  if (typeof panel.requestClose === 'function') panel.requestClose()
  else if (panel.dispatchEvent(new Event('cancel', { cancelable: true }))) panel.close()
}
function shouldClose(dy: number, speed: number, height: number) {
  return dy > height * 0.32 || (dy > 24 && speed > 0.55)
}
function ownsClick(root: HTMLElement, event: MouseEvent) {
  return !event.defaultPrevented && (event.target as Element).closest('[data-dialog]') === root
}
function dismissInside(target: Element, panel: HTMLDialogElement) {
  if (target.closest('[data-dialog-close]')) panel.close()
}
export function connectDialog(root: HTMLElement) {
  const events = new AbortController()
  const { signal } = events
  const panel = part<HTMLDialogElement>(root, 'dialog[data-dialog-content]')
  if (!panel) return () => {}
  const trigger = part(root, '[data-dialog-trigger]')
  trigger?.setAttribute('aria-controls', identify(panel))
  const update = viewport(panel, signal)
  const open = () => {
    describe(root, panel)
    panel.showModal()
    update?.()
  }
  root.addEventListener(
    'click',
    (event) => {
      const target = event.target as Element
      if (!ownsClick(root, event)) return
      if (target.closest('[data-dialog-trigger]')) open()
      else dismissInside(target, panel)
    },
    { signal },
  )
  panel.addEventListener(
    'close',
    () => {
      if (!panel.open) trigger?.focus({ preventScroll: true })
    },
    { signal },
  )
  backdrop(root, panel, signal)
  sheet(panel, signal)
  return () => {
    events.abort()
    panel.close()
  }
}
