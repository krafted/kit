import { reveal, snapshot, type Handoff } from '../../lib/preview-motion'
import { watchTouch, type Point } from '../../lib/swipe-preview'
import '../../theme.css'
import { placePanel, releasePanel } from '../../lib/anchor'
import { glassClass, glass } from '../glass/glass'
import { classes as base } from './tooltip.gen'
import './tooltip.gen.css'
export const classes = { ...base, content: base.content + ' ' + glassClass }
type Size = { width: number; height: number; radius?: number }
type Side = 'top' | 'bottom' | 'left' | 'right'
type Align = 'start' | 'center' | 'end'
export type TooltipOptions = { side?: Side; align?: Align; sideOffset?: number; alignOffset?: number }

let serial = 0
const reverse = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const
function placement(side: Side, anchor: DOMRect, popup: Size, gap: number) {
  const space = {
    left: anchor.left,
    right: innerWidth - anchor.right,
    top: anchor.top,
    bottom: innerHeight - anchor.bottom,
  }
  const required = { left: popup.width, right: popup.width, top: popup.height, bottom: popup.height }
  if (space[side] >= required[side] + gap + 8) return side
  const other = reverse[side]
  return space[side] >= space[other] ? side : other
}
function locate(tip: HTMLElement, anchor: HTMLElement | DOMRect, gap: number, align: Align, size: Size) {
  const rect = anchor instanceof HTMLElement ? anchor.getBoundingClientRect() : anchor
  const side = placement(preferred(tip), rect, size, gap)
  const ratio = { start: 0, center: 0.5, end: 1 }[align]
  const offset = Number(tip.dataset.alignOffset || 0)
  placePanel(tip, anchor, { side, align: ratio, gap, offset, size })
  tip.style.setProperty('--tip-origin', reverse[side])
}
function preferred(tip: HTMLElement) {
  return (tip.dataset.side as Side) || 'top'
}
function alignment(tip: HTMLElement) {
  return (tip.dataset.align as Align) || 'center'
}
function position(tip: HTMLElement, trigger: HTMLElement, size: Size, point?: Point) {
  if (point) return locate(tip, new DOMRect(point.x, point.y, 0, 0), 28, 'center', size)
  const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
  locate(tip, trigger, Number(tip.dataset.sideOffset ?? 6) * scale, alignment(tip), size)
}

type Control = { manual?: boolean; transfer: () => Handoff; open: (point?: Point) => void; close: () => void }
const triggers = new Map<Element, Control>()
let current: Control | undefined
let stop: AbortController | undefined
function closest(target: EventTarget | null) {
  if (!(target instanceof Element)) return
  const el = target.closest('[data-kit-tip-trigger]')
  if (el) return triggers.get(el)
}
function describe(trigger: HTMLElement, tip: HTMLElement) {
  tip.id ||= 'kit-tooltip-' + ++serial
  const ids = () => (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
  const had = ids().includes(tip.id)
  if (!had) trigger.setAttribute('aria-describedby', [...ids(), tip.id].join(' '))
  return () => {
    if (had) return
    const rest = ids().filter((id) => id !== tip.id)
    if (rest.length) trigger.setAttribute('aria-describedby', rest.join(' '))
    else trigger.removeAttribute('aria-describedby')
  }
}
function toolbarHold(trigger: HTMLElement, c: Control, signal: AbortSignal) {
  if (!trigger.matches('.kit-toolbar button')) return
  let timer = 0
  let held = false
  let start: PointerEvent
  trigger.addEventListener(
    'pointermove',
    (e) => {
      if (!timer) return
      if (Math.hypot(start.clientX - e.clientX, start.clientY - e.clientY) > 9) end()
    },
    { signal },
  )
  function end() {
    clearTimeout(timer)
    timer = 0
    if (held) c.close()
  }
  trigger.addEventListener(
    'pointerdown',
    (e) => {
      held = false
      if (e.pointerType !== 'touch' || !e.isPrimary) return
      start = e
      timer = window.setTimeout(() => {
        held = true
        c.open({ x: e.clientX, y: e.clientY - 14 })
      }, 420)
    },
    { signal },
  )
  trigger.addEventListener('pointerup', end, { signal })
  trigger.addEventListener('pointercancel', end, { signal })
  trigger.addEventListener(
    'click',
    (e) => {
      if (!held || e.detail === 0) return
      held = false
      e.preventDefault()
      e.stopImmediatePropagation()
    },
    { capture: true, signal },
  )
  signal.addEventListener('abort', end)
}
function closeTouch() {
  if (current && !current.manual) current.close()
}
function listen(trigger: HTMLElement, c: Control, signal: AbortSignal) {
  toolbarHold(trigger, c, signal)
  trigger.dataset.kitTipTrigger = ''
  trigger.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'touch' && closest(e.target) === c) c.open()
    },
    { signal },
  )
  trigger.addEventListener(
    'focus',
    () => {
      // A menu may restore focus while its own popover is still closing.
      queueMicrotask(() => {
        if (!signal.aborted && trigger.matches(':focus-visible')) c.open()
      })
    },
    { signal },
  )
  trigger.addEventListener('blur', c.close, { signal })
  if (trigger.matches('a')) trigger.addEventListener('pointerdown', c.close, { signal })
  triggers.set(trigger, c)
  stop ??= watchTouch(closest, closeTouch)
  signal.addEventListener('abort', () => {
    delete trigger.dataset.kitTipTrigger
    triggers.delete(trigger)
    if (!triggers.size) {
      stop?.abort()
      stop = undefined
    }
  })
}
// Keep the hint readable as the pointer crosses the gap, without intercepting clicks.
function hoverBridge(trigger: HTMLElement, tip: HTMLElement, close: () => void, signal: AbortSignal) {
  let timer = 0
  function leave(event: PointerEvent) {
    if (event.pointerType === 'touch' || trigger.matches(':focus-visible')) return
    timer = window.setTimeout(close, 120)
    window.addEventListener('pointermove', track, { signal, passive: true })
  }
  function track(event: PointerEvent) {
    const rect = tip.getBoundingClientRect()
    if (inside(rect, event)) {
      clearTimeout(timer)
      timer = 0
    } else if (!timer) close()
  }
  function clear() {
    clearTimeout(timer)
    window.removeEventListener('pointermove', track)
  }
  trigger.addEventListener('pointerleave', leave, { signal })
  trigger.addEventListener('pointerenter', clear, { signal })
  signal.addEventListener('abort', clear)
}
function inside(r: DOMRect, e: PointerEvent) {
  const x = e.clientX - r.x,
    y = e.clientY - r.y
  return Math.min(x, y, r.width - x, r.height - y) >= 0
}
function whileOpen(
  trigger: HTMLElement,
  tip: HTMLElement,
  layout: () => void,
  close: () => void,
  hold: () => void,
) {
  const controller = new AbortController()
  const { signal } = controller
  if (!tip.hasAttribute('data-value-tip')) hoverBridge(trigger, tip, close, signal)
  popover(trigger)?.addEventListener('beforetoggle', hold, { signal })
  const resize = new ResizeObserver(layout)
  resize.observe(trigger)
  resize.observe(tip.querySelector('[data-tip-label]')!)
  const observer = new MutationObserver(layout)
  observer.observe(tip, {
    attributes: true,
    attributeFilter: ['data-side', 'data-align', 'data-side-offset', 'data-align-offset'],
  })
  window.addEventListener('scroll', layout, { signal, passive: true, capture: true })
  window.addEventListener('resize', layout, { signal })
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') close()
    },
    { signal },
  )
  return () => {
    resize.disconnect()
    observer.disconnect()
    controller.abort()
  }
}
function motion(tip: HTMLElement, trigger: HTMLElement) {
  const effect = glass(tip)
  let animation: Animation | undefined
  let target: Size | undefined
  let latest: Point | undefined

  function layout(point?: Point) {
    latest = point
    const size = target ?? { width: tip.offsetWidth, height: tip.offsetHeight }
    position(tip, trigger, size, point)
    effect.apply()
  }
  function enter(from: Handoff | undefined, point?: Point) {
    delete tip.dataset.follow
    tip.showPopover()
    target = tip.getBoundingClientRect()
    layout(point)
    animation = reveal(tip, from)
    tip.dataset.follow = ''
    function settle() {
      target = undefined
      layout(latest)
    }
    if (animation) animation.onfinish = settle
    else settle()
  }
  function reset() {
    if (animation) {
      animation.onfinish = null
      animation.cancel()
    }
    target = undefined
    effect.reset()
  }
  return { enter, layout, reset }
}
function popover(trigger: HTMLElement) {
  if (trigger instanceof HTMLButtonElement || trigger instanceof HTMLInputElement)
    return trigger.popoverTargetElement
  return null
}
function expanded(trigger: HTMLElement) {
  return trigger.matches('[aria-expanded="true"]') || popover(trigger)?.matches(':popover-open')
}
// Restoring focus after closing a popup is part of the same interaction.
function popupGuard(trigger: HTMLElement, dismiss: () => void, signal: AbortSignal) {
  let held = false
  function hold() {
    held = true
    dismiss()
  }
  function release() {
    if (!expanded(trigger)) held = false
  }
  const observer = new MutationObserver(() => {
    if (expanded(trigger)) hold()
  })
  observer.observe(trigger, { attributes: true, attributeFilter: ['aria-expanded'] })
  signal.addEventListener('abort', () => observer.disconnect())
  trigger.addEventListener('blur', release, { signal })
  trigger.addEventListener('pointerleave', release, { signal })
  // The pointer can leave while the menu is open and return after an outside click.
  trigger.addEventListener(
    'pointerover',
    (e) => {
      if (e.relatedTarget instanceof Node && !trigger.contains(e.relatedTarget)) release()
    },
    { signal },
  )
  trigger.addEventListener(
    'pointerdown',
    () => {
      if (trigger.hasAttribute('aria-haspopup') || popover(trigger)) hold()
    },
    { signal },
  )
  return { hold, blocked: () => held || expanded(trigger) }
}
function previousTip() {
  return current?.transfer()
}
function bind(trigger: HTMLElement, tip: HTMLElement, manual?: boolean) {
  const controller = new AbortController()
  const transition = motion(tip, trigger)
  const restore = tip.ariaHidden === 'true' ? () => {} : describe(trigger, tip)
  const guard = popupGuard(
    trigger,
    () => {
      delete tip.dataset.follow
      close()
    },
    controller.signal,
  )
  let point: Point | undefined
  let cleanup = () => {}
  function layout() {
    if (current === control) transition.layout(point)
  }
  function open(next?: Point) {
    if (guard.blocked()) return
    point = next
    if (current === control) return layout()
    const from = previousTip()
    current = control
    transition.enter(from, point)
    cleanup = whileOpen(trigger, tip, layout, close, guard.hold)
  }
  function transfer() {
    const visible = snapshot(tip)
    delete tip.dataset.follow
    close()
    return visible
  }
  function close() {
    if (current !== control) return
    current = undefined
    cleanup()
    transition.reset()
    if (tip.matches(':popover-open')) tip.hidePopover()
    releasePanel(tip)
  }
  const control = { open, close, transfer, manual }
  if (!manual) listen(trigger, control, controller.signal)
  function release() {
    close()
    restore()
    controller.abort()
  }
  return { open, close, release, isOpen: () => current === control }
}
function triggerFor(tip: HTMLElement) {
  const host = tip.previousElementSibling
  if (!host) return null
  return controlFor(host)
}
function controlFor(host: Element) {
  if (host.matches('.kit-slider,kit-slider')) return host.querySelector('input')
  if (host.matches('kit-button,kit-menu-trigger')) return host.firstElementChild
  return host
}
export function connectTooltip(root: HTMLElement) {
  let release = () => {}
  function sync() {
    release()
    const tip = root.querySelector<HTMLElement>(':scope > [data-kit-tip]')
    if (!tip) return
    const trigger = triggerFor(tip)
    if (trigger instanceof HTMLElement) release = bind(trigger, tip).release
  }
  const observer = new MutationObserver(sync)
  observer.observe(root, { childList: true })
  sync()
  return () => {
    observer.disconnect()
    release()
  }
}

// The trigger already exposes the full text to assistive technology.
export function textTooltip(trigger: HTMLElement, text: string, manual = false) {
  const tip = document.createElement('span')
  tip.className = classes.content
  tip.dataset.kitTip = ''
  tip.role = 'tooltip'
  tip.ariaHidden = 'true'
  tip.popover = 'manual'
  const label = document.createElement('span')
  label.dataset.tipLabel = ''
  label.textContent = text
  tip.append(label)
  document.body.append(tip)
  if (manual) tip.dataset.valueTip = ''
  const control = bind(trigger, tip, manual)
  return {
    isOpen: control.isOpen,
    open: control.open,
    close: control.close,
    update(value: string) {
      if (label.textContent !== value) label.textContent = value
    },
    release() {
      control.release()
      tip.remove()
    },
  }
}
