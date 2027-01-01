import { afterEach, it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import axe from 'axe-core'
import { connectAccordion } from './accordion'
const root = document.createElement('main')
let release: () => void
function mount() {
  root.dataset.accordion = 'single'
  document.body.append(root)
  root.innerHTML = ['Shipping', 'Returns', 'Payment']
    .map(
      (label, i) => `<details data-accordion-item data-default-open="${i === 0}">
 <summary aria-disabled="${i === 1}" tabindex="${i === 1 ? -1 : 0}"><span data-accordion-label="">${label}</span></summary>
 <div data-accordion-body>More information</div>
 </details>`,
    )
    .join('')
  release = connectAccordion(root)
  return [...root.querySelectorAll('details')]
}
afterEach(() => {
  release()
  root.remove()
})
it('supports native disclosure keys, skips disabled items and groups by default', async () => {
  const [a, b, c] = mount()
  const [first, disabled, last] = root.querySelectorAll('summary')
  expect(a.open).toBe(true)
  disabled.querySelector('span')!.click()
  expect(b.open).toBe(false)
  first.focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(last)
  const label = last.querySelector('span')!
  expect(getComputedStyle(last).outlineStyle).toBe('none')
  expect(getComputedStyle(label).outlineWidth).toBe('2px')
  expect(label.offsetWidth).toBeLessThan(last.offsetWidth)
  await userEvent.keyboard('{Enter}')
  expect(c.open).toBe(true)
  expect(a.open).toBe(false)
  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(first)
  expect((await axe.run(root)).violations.map((v) => v.id)).toEqual([])
})
it('can change modes and keep several sections open', async () => {
  const [a, , c] = mount()
  root.dataset.accordion = 'multiple'
  await expect.poll(() => a.name).toBe('')
  c.querySelector('summary')!.click()
  expect([a.open, c.open]).toEqual([true, true])
  root.dataset.accordion = 'single'
  await expect.poll(() => [a, c].filter((item) => item.open)).toHaveLength(1)
})
it('keeps the closing body visible during collapse and separates adjacent items only', async () => {
  const [first, , last] = mount()
  expect(getComputedStyle(first).borderBottomWidth).toBe('1px')
  expect(getComputedStyle(last).borderBottomWidth).toBe('0px')
  const expanded = first.offsetHeight
  first.open = false
  await expect.poll(() => first.offsetHeight, { interval: 10 }).toBeLessThan(expanded)
  expect(first.offsetHeight).toBeGreaterThan(last.offsetHeight + 1)
  expect(getComputedStyle(first.querySelector('[data-accordion-body]')!).visibility).toBe('visible')
  await expect.poll(() => first.offsetHeight).toBe(last.offsetHeight + 1)
})
