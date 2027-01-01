import { afterEach, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import axe from 'axe-core'
import { sliderClass, thumbClass, connectSlider } from './slider'
const form = document.createElement('form')
let release: () => void
function mount() {
  form.innerHTML = `<span class="${sliderClass}" data-stops="-10,20,20,30,55">
 <input name="frame" aria-label="Frame" type="range" min="10" max="50" step="5" value="20">
 <span class="kit-slider-track" aria-hidden="true"></span>
 <span class="${thumbClass}" aria-hidden="true"></span></span>`
  document.body.append(form)
  const root = form.querySelector('span')!
  release = connectSlider(root)
  return {
    root,
    input: form.querySelector('input')!,
    progress: () => root.style.getPropertyValue('--slider-progress'),
  }
}
afterEach(() => {
  release()
  form.remove()
})
it('respects native stepping, endpoints, disabled state and form reset', async () => {
  const { input, root, progress } = mount()
  expect(root.querySelectorAll('.kit-slider-track > span')).toHaveLength(2)
  expect(progress()).toBe('0.25')
  input.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(new FormData(form).get('frame')).toBe('25')
  expect(progress()).toBe('0.375')
  await userEvent.keyboard('{End}')
  expect(progress()).toBe('1')
  form.reset()
  await expect.poll(progress).toBe('0.25')
  input.blur()
  input.disabled = true
  input.focus()
  expect(new FormData(form).has('frame')).toBe(false)
  expect(document.activeElement).not.toBe(input)
})
it('updates playback position and markers when the consumer changes bounds', async () => {
  const { input, root, progress } = mount()
  input.value = '40'
  root.dataset.value = '40'
  await expect.poll(progress).toBe('0.75')
  input.max = '70'
  await expect.poll(progress).toBe('0.5')
  expect(root.querySelectorAll('.kit-slider-track > span')).toHaveLength(3)
  expect((await axe.run(root)).violations.map((v) => v.id)).toEqual([])
})
it('raises the lens only while pressed', () => {
  const { input, root } = mount()
  input.dispatchEvent(new PointerEvent('pointerdown'))
  expect(root.hasAttribute('data-pressed')).toBe(true)
  window.dispatchEvent(new PointerEvent('pointercancel'))
  expect(root.hasAttribute('data-pressed')).toBe(false)
})
it('scrubs without a thumb and retains native keyboard input and a stable hit area', async () => {
  const { root, input, progress } = mount()
  const height = input.offsetHeight
  root.dataset.variant = 'scrubber'
  const rail = root.querySelector<HTMLElement>('.kit-slider-track')!
  expect(getComputedStyle(rail).outlineStyle).toBe('none')
  const thumb = root.querySelector<HTMLElement>('.kit-slider-thumb')!
  expect(thumb.offsetWidth).toBe(0)
  input.dispatchEvent(new PointerEvent('pointerdown'))
  expect(input.offsetHeight).toBe(height)
  window.dispatchEvent(new PointerEvent('pointerup'))
  input.focus()
  await userEvent.keyboard('{Home}')
  expect(progress()).toBe('0')
  expect(input.offsetHeight).toBe(44)
  expect(getComputedStyle(root).outlineStyle).toBe('none')
  expect(getComputedStyle(rail).outlineWidth).toBe('2px')
  expect(rail.offsetHeight).toBeLessThan(height)
  root.dataset.variant = 'default'
  expect(thumb.offsetWidth).toBeGreaterThan(0)
})
it('opts into value hints and follows the accessible value until dismissed', async () => {
  const { input, root } = mount()
  const hint = () => document.querySelector('[data-value-tip]:popover-open')?.textContent
  input.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(hint()).toBeUndefined()
  root.dataset.valueTooltip = 'true'
  await userEvent.keyboard('{ArrowRight}')
  expect(hint()).toBe('30')
  input.setAttribute('aria-valuetext', '0:30')
  await expect.poll(hint).toBe('0:30')
  await userEvent.keyboard('{Escape}')
  expect(hint()).toBeUndefined()
  expect(document.activeElement).toBe(input)
})
