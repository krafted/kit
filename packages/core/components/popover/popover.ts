import '../../theme.css'
import { placePanel, releasePanel, panelOrigin } from '../../lib/anchor'
import { glassClass, glass } from '../glass/glass'
import { classes as base } from './popover.gen'
import './popover.gen.css'

export const classes = { ...base, content: base.content + ' ' + glassClass + ' kit-glass-panel' }
const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const
const fractions = { start: 0, center: 0.5, end: 1 }
type Side = keyof typeof opposite
export type PopoverOptions = {
  side?: Side
  align?: keyof typeof fractions
  sideOffset?: number
  alignOffset?: number
  activation?: 'click' | 'hover'
}
function sideFor(side: Side, rect: DOMRect, panel: HTMLElement, gap: number) {
  const space = {
    left: rect.left,
    right: innerWidth - rect.right,
    top: rect.top,
    bottom: innerHeight - rect.bottom,
  }
  const { offsetWidth: w, offsetHeight: h } = panel
  const size = { left: w, right: w, top: h, bottom: h }[side]
  if (space[side] >= size + gap + 8) return side
  return space[opposite[side]] > space[side] ? opposite[side] : side
}
function place(button: HTMLElement, panel: HTMLElement) {
  const { side, align, sideOffset, alignOffset } = {
    side: 'top',
    align: 'center',
    sideOffset: '8',
    alignOffset: '0',
    ...panel.dataset,
  }
  const rect = button.getBoundingClientRect()
  const gap = Number(sideOffset)
  placePanel(panel, button, {
    side: sideFor(side as Side, rect, panel, gap),
    align: fractions[align as keyof typeof fractions],
    gap,
    offset: Number(alignOffset),
  })
  panel.style.transformOrigin = panelOrigin(
    rect,
    panel.offsetLeft,
    panel.offsetTop,
    panel.offsetWidth,
    panel.offsetHeight,
  )
}
function watch(button: HTMLElement, panel: HTMLElement, signal: AbortSignal) {
  const refresh = () => place(button, panel)
  const resize = new ResizeObserver(refresh)
  resize.observe(panel)
  resize.observe(button)
  const options = new MutationObserver(refresh)
  options.observe(panel, {
    attributes: true,
    attributeFilter: ['data-side', 'data-align', 'data-side-offset', 'data-align-offset'],
  })
  window.addEventListener('resize', refresh, { signal })
  document.addEventListener('scroll', refresh, { capture: true, signal })
  signal.addEventListener('abort', () => {
    resize.disconnect()
    options.disconnect()
    releasePanel(panel)
  })
  refresh()
}
function hover(button: HTMLElement, panel: HTMLElement, signal: AbortSignal) {
  let timer: ReturnType<typeof setTimeout>
  const cancel = () => clearTimeout(timer)
  const leave = () => {
    cancel()
    timer = setTimeout(() => panel.hidePopover(), 180)
  }
  function enter() {
    cancel()
    if (button.matches(':disabled,[aria-disabled="true"]')) return
    if (panel.dataset.activation === 'hover') panel.showPopover()
  }
  button.addEventListener(
    'pointerenter',
    (e) => {
      if (e.pointerType !== 'touch') enter()
    },
    { signal },
  )
  button.addEventListener(
    'focus',
    () => {
      if (button.matches(':focus-visible')) enter()
    },
    { signal },
  )
  for (const el of [button, panel]) {
    el.addEventListener('pointerenter', cancel, { signal })
    el.addEventListener(
      'pointerleave',
      (e) => {
        if (e.pointerType !== 'touch' && panel.dataset.activation === 'hover') leave()
      },
      { signal },
    )
    el.addEventListener('focusin', cancel, { signal })
    el.addEventListener('focusout', leave, { signal })
  }
  signal.addEventListener('abort', cancel)
}
function invoker(button: HTMLElement, panel: HTMLElement, signal: AbortSignal) {
  if (button instanceof HTMLButtonElement && button.type === 'button') {
    const prior = button.popoverTargetElement
    button.popoverTargetElement = panel
    signal.addEventListener('abort', () => {
      button.popoverTargetElement = prior
    })
  }
  button.addEventListener(
    'click',
    (event) => {
      if (event.defaultPrevented) return
      event.preventDefault()
      panel.togglePopover()
    },
    { signal },
  )
}
export function bindPopover(button: HTMLElement, panel: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  const surface = glass(panel)
  let session: AbortController | undefined
  const stop = () => {
    session?.abort()
    session = undefined
    surface.reset()
    button.ariaExpanded = 'false'
  }
  function start() {
    if (session || !panel.matches(':popover-open')) return
    session = new AbortController()
    watch(button, panel, session.signal)
    surface.apply()
  }
  panel.addEventListener('toggle', start, { signal })
  button.ariaExpanded = 'false'
  invoker(button, panel, signal)
  hover(button, panel, signal)
  panel.addEventListener(
    'beforetoggle',
    (e) => {
      if (e.newState === 'closed') return stop()
      button.ariaExpanded = 'true'
      queueMicrotask(() => {
        if (!signal.aborted) start()
      })
    },
    { signal },
  )
  return () => {
    controller.abort()
    if (panel.matches(':popover-open')) panel.hidePopover()
    stop()
  }
}
function trigger(panel: HTMLElement) {
  const host = panel.previousElementSibling
  if (host?.matches('kit-button')) return host.querySelector('button')
  return host
}
export function connectPopover(root: HTMLElement) {
  let release = () => {}
  function sync() {
    release()
    const panel = root.querySelector<HTMLElement>(':scope > [data-kit-popover]')
    if (!panel) return
    const button = trigger(panel)
    if (button instanceof HTMLElement) release = bindPopover(button, panel)
  }
  const observer = new MutationObserver(sync)
  observer.observe(root, { childList: true })
  sync()
  return () => {
    observer.disconnect()
    release()
  }
}
