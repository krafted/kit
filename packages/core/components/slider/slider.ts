import { textTooltip } from '../tooltip/tooltip'
import '../../theme.css'
import { connectKnob, glassClass } from '../glass/glass'
import { classes } from './slider.gen'
import './slider.gen.css'
export type SliderSize = 'sm' | 'md' | 'lg'
export const sliderClass = classes.root + ' kit-slider'
export const thumbClass = glassClass + ' kit-slider-thumb'

function fraction(input: HTMLInputElement, value: number) {
  const min = Number(input.min)
  const span = Number(input.max || 100) - min
  return span > 0 ? (value - min) / span : 0
}
function ratios(root: HTMLElement, input: HTMLInputElement) {
  const points = (root.dataset.stops ?? '').split(',').filter(Boolean)
  return points.map((x) => fraction(input, Number(x))).filter((stop) => stop >= 0 && stop <= 1)
}
function marks(root: HTMLElement, input: HTMLInputElement) {
  const stops = new Set(ratios(root, input))
  const children = []
  for (const stop of stops) {
    const mark = document.createElement('span')
    mark.style.insetInlineStart = stop * 100 + '%'
    children.push(mark)
  }
  root.querySelector('.kit-slider-track')!.replaceChildren(...children)
}
function valuePoint(root: HTMLElement, input: HTMLInputElement) {
  const rect = root.querySelector('.kit-slider-track')!.getBoundingClientRect()
  const progress = fraction(input, input.valueAsNumber)
  const ratio = input.matches(':dir(rtl)') ? 1 - progress : progress
  return { x: rect.left + rect.width * ratio, y: rect.top + rect.height / 2 - 7 }
}
function valueHint(root: HTMLElement, input: HTMLInputElement, signal: AbortSignal) {
  let tip: ReturnType<typeof textTooltip> | undefined
  const label = () => input.getAttribute('aria-valuetext') || input.value
  function close() {
    tip?.close()
  }
  function show() {
    if (!root.matches('[data-value-tooltip]:not([data-value-tooltip=false])')) return close()
    tip ??= textTooltip(input, label(), true)
    tip.update(label())
    tip.open(valuePoint(root, input))
  }
  function update() {
    if (tip?.isOpen()) show()
  }
  input.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') return close()
      if (/^(Arrow|Page|Home|End)/.test(e.key)) show()
    },
    { signal },
  )
  input.addEventListener('blur', close, { signal })
  window.addEventListener('scroll', update, { capture: true, signal })
  window.addEventListener('resize', update, { signal })
  signal.addEventListener('abort', () => tip?.release())
  return { show, close, update }
}
function press(input: HTMLInputElement, root: HTMLElement, signal: AbortSignal) {
  const hint = valueHint(root, input, signal)
  const end = () => {
    if (!root.hasAttribute('data-pressed')) return
    delete root.dataset.pressed
    hint.close()
  }
  input.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || input.matches(':disabled')) return
      root.dataset.pressed = ''
      hint.show()
    },
    { signal },
  )
  window.addEventListener('pointerup', end, { signal })
  window.addEventListener('pointercancel', end, { signal })
  window.addEventListener('blur', end, { signal })
  return hint
}
export function connectSlider(root: HTMLElement) {
  const input = root.querySelector('input')!
  let release: (() => void) | undefined
  const events = new AbortController()
  const { signal } = events
  const hint = press(input, root, signal)
  const update = () => {
    root.style.setProperty('--slider-progress', String(fraction(input, input.valueAsNumber)))
    hint.update()
  }
  function clearLens() {
    release?.()
    release = undefined
  }
  const refresh = () => {
    update()
    if (root.dataset.variant === 'scrubber') clearLens()
    else release ??= connectKnob(root.querySelector<HTMLElement>('.kit-slider-thumb')!)
    marks(root, input)
  }
  const observer = new MutationObserver(refresh)
  observer.observe(root, { attributes: true, attributeFilter: ['data-stops', 'data-variant'] })
  observer.observe(input, { attributes: true, attributeFilter: ['min', 'max', 'step'] })
  const value = new MutationObserver(update)
  value.observe(root, { attributes: true, attributeFilter: ['data-value', 'data-value-tooltip'] })
  value.observe(input, { attributes: true, attributeFilter: ['value', 'aria-valuetext'] })
  input.addEventListener('input', update, { signal })
  input.addEventListener('change', update, { signal })
  input.form?.addEventListener('reset', () => queueMicrotask(update), { signal })
  refresh()
  return () => {
    events.abort()
    observer.disconnect()
    value.disconnect()
    clearLens()
  }
}
