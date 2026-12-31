import { afterEach, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { classes, connectToolbar, toolbarClass } from './toolbar'
import { connectPopover, classes as panels } from '../popover/popover'

const root = document.createElement('div')
let stop: () => void
function mount() {
  document.body.append(root)
  root.className = toolbarClass('glass')
  root.role = 'toolbar'
  root.ariaLabel = 'Canvas tools'
  root.ariaOrientation = 'horizontal'
  root.innerHTML = `<div role="group" class="${classes.group}"><button>Less</button><button disabled>Reset</button><button>More</button></div>
 <input aria-label="Time" type="range"><input aria-label="Zoom" type="number"><select aria-label="Speed"><option>1x</option></select>
 <div role="radiogroup"><button role="radio">Front</button></div>
 <button aria-disabled="true">Save</button>`
  stop = connectToolbar(root)
  return root.querySelectorAll('button')
}
afterEach(() => {
  stop()
  root.remove()
  root.removeAttribute('style')
})
it('wraps and skips disabled actions, tracks disabled changes and restores tabindex', async () => {
  const [first, , last] = mount()
  first.focus()
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(last)
  expect(first.tabIndex).toBe(-1)
  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(first)
  root.ariaOrientation = 'vertical'
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(first)
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(last)
  last.disabled = true
  await expect.poll(() => first.tabIndex).toBe(0)
  stop()
  expect(first.hasAttribute('tabindex')).toBe(false)
})
it('keeps field, select and radio navigation local', () => {
  mount()
  for (const el of root.querySelectorAll<HTMLElement>('input, select,[role=radio]')) {
    el.focus()
    expect(el.tabIndex).toBe(0)
    expect(
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })),
    ).toBe(true)
  }
})
it('wraps on narrow canvases without clipping an interactive popover', async () => {
  mount()
  root.style.width = '150px'
  const owner = root.appendChild(document.createElement('span'))
  owner.innerHTML = `<button type="button">Details</button><span data-kit-popover popover="auto" class="${panels.content}"><button>Done</button></span>`
  const disconnect = connectPopover(owner)
  try {
    const [trigger, done] = owner.querySelectorAll('button')
    await userEvent.click(trigger)
    expect(owner.querySelector(':popover-open')).toBeTruthy()
    expect(done.tabIndex).toBe(0)
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth)
    await userEvent.keyboard('{Escape}')
    expect(trigger.ariaExpanded).toBe('false')
  } finally {
    disconnect()
  }
})
