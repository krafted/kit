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
function press(input: HTMLInputElement, root: HTMLElement, signal: AbortSignal) {
  const end = () => delete root.dataset.pressed
  input.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || input.matches(':disabled')) return
      root.dataset.pressed = ''
    },
    { signal },
  )
  window.addEventListener('pointerup', end, { signal })
  window.addEventListener('pointercancel', end, { signal })
  window.addEventListener('blur', end, { signal })
}
export function connectSlider(root: HTMLElement) {
  const input = root.querySelector('input')!
  let release: (() => void) | undefined
  const events = new AbortController()
  const { signal } = events
  const update = () =>
    root.style.setProperty('--slider-progress', String(fraction(input, input.valueAsNumber)))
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
  value.observe(root, { attributes: true, attributeFilter: ['data-value'] })
  value.observe(input, { attributes: true, attributeFilter: ['value'] })
  input.addEventListener('input', update, { signal })
  input.addEventListener('change', update, { signal })
  input.form?.addEventListener('reset', () => queueMicrotask(update), { signal })
  press(input, root, signal)
  refresh()
  return () => {
    events.abort()
    observer.disconnect()
    value.disconnect()
    clearLens()
  }
}
