import '../../theme.css'
import { connectKnob, glassClass } from '../glass/glass'
import { classes } from './toggle.gen'
import './toggle.gen.css'

export type ToggleSize = 'sm' | 'md' | 'lg'
export const toggleClass = classes.root + ' kit-toggle'
export const thumbClass = glassClass + ' kit-toggle-thumb'

type Drag = { id: number; start: number; initial: number; travel: number; position: number; moved: boolean }
function startDrag(input: HTMLInputElement, e: PointerEvent): Drag {
  const style = getComputedStyle(input)
  const distance = parseFloat(style.getPropertyValue('--toggle-distance'))
  const expansion = Number(style.getPropertyValue('--toggle-expansion'))
  const dir = input.matches(':dir(rtl)') ? -1 : 1
  const initial = Number(input.checked)
  return {
    id: e.pointerId,
    start: e.clientX,
    initial,
    travel: dir * distance * expansion,
    position: initial,
    moved: false,
  }
}
function nearStart(drag: Drag, delta: number) {
  return !drag.moved && Math.abs(delta) < 3
}
function move(root: HTMLElement, drag: Drag, e: PointerEvent) {
  const delta = e.clientX - drag.start
  if (nearStart(drag, delta)) return
  drag.moved = true
  drag.position = Math.min(1, Math.max(0, drag.initial + delta / drag.travel))
  root.style.setProperty('--toggle-progress', String(drag.position))
  root.dataset.dragging = drag.position >= 0.5 ? 'on' : 'off'
}
function clear(root: HTMLElement) {
  delete root.dataset.pressed
  delete root.dataset.dragging
  root.style.removeProperty('--toggle-progress')
}
function primary(input: HTMLInputElement, e: PointerEvent) {
  return e.button === 0 && e.isPrimary && !input.matches(':disabled')
}
function commit(input: HTMLInputElement, drag: Drag) {
  if (!drag.moved) return
  const checked = drag.position >= 0.5
  if (input.checked !== checked) input.click()
}
export function connectToggle(root: HTMLElement) {
  const input = root.querySelector('input')!
  const events = new AbortController()
  const { signal } = events
  const release = connectKnob(root.querySelector<HTMLElement>('.kit-toggle-thumb')!)
  let drag: Drag | undefined
  let suppress = false
  function cancel() {
    drag = undefined
    clear(root)
  }
  input.addEventListener(
    'pointerdown',
    (e) => {
      if (!primary(input, e)) return
      suppress = false
      drag = startDrag(input, e)
      root.dataset.pressed = ''
      input.setPointerCapture(e.pointerId)
    },
    { signal },
  )
  input.addEventListener(
    'pointermove',
    (e) => {
      if (drag?.id === e.pointerId) move(root, drag, e)
    },
    { signal },
  )
  input.addEventListener(
    'pointerup',
    (e) => {
      if (drag?.id !== e.pointerId) return
      const last = drag
      move(root, last, e)
      cancel()
      suppress = last.moved
      commit(input, last)
    },
    { signal },
  )
  suppressClicks(input, signal, () => suppress)
  input.addEventListener('lostpointercapture', cancel, { signal })
  input.addEventListener('pointercancel', cancel, { signal })
  return () => {
    events.abort()
    cancel()
    release()
  }
}
function suppressClicks(input: HTMLInputElement, signal: AbortSignal, suppress: () => boolean) {
  input.addEventListener(
    'click',
    (e) => {
      // A drag commits on release, including when touch generates no follow-up click.
      if (!suppress() || !e.detail) return

      e.preventDefault()
      e.stopImmediatePropagation()
    },
    { capture: true, signal },
  )
}
