import { afterEach, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import axe from 'axe-core'
import { connectDialog } from './dialog'
const root = document.createElement('div')
let release: () => void
function mount() {
  document.body.append(root)
  root.dataset.dialog = ''
  root.innerHTML = `<button data-dialog-trigger aria-haspopup="dialog">Open</button>
 <dialog data-dialog-content>
 <div data-dialog-grip aria-hidden="true"></div>
 <h2 data-dialog-title>Settings</h2>
 <p data-dialog-description>Update preferences</p>
 <input aria-label="Name" autofocus><button data-dialog-close>Done</button>
 </dialog>`
  release = connectDialog(root)
  const panel = root.querySelector('dialog')!
  const trigger = root.querySelector('button')!
  trigger.focus()
  trigger.click()
  return { panel, trigger }
}
afterEach(() => {
  release()
  root.remove()
  delete root.dataset.scaleBackground
  delete root.dataset.scaleSheet
  delete root.dataset.presentation
  delete root.dataset.outside
})
it('names the modal, confines focus and restores the trigger on Escape', async () => {
  const { panel, trigger } = mount()
  expect(panel.matches(':modal')).toBe(true)
  expect(panel.ariaLabelledByElements?.[0].textContent).toBe('Settings')
  expect(panel.ariaDescribedByElements?.[0].textContent).toBe('Update preferences')
  expect(document.activeElement).toBe(panel.querySelector('input'))
  trigger.focus()
  expect(panel.contains(document.activeElement)).toBe(true)
  expect((await axe.run(panel)).violations.map((v) => v.id)).toEqual([])
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => panel.open).toBe(false)
  expect(document.activeElement).toBe(trigger)
})
function backdrop(panel: HTMLDialogElement) {
  panel.dispatchEvent(new PointerEvent('pointerdown', { clientX: 1, clientY: 1 }))
  panel.dispatchEvent(new MouseEvent('click', { clientX: 1, clientY: 1 }))
}
it('requires a backdrop press and release and respects cancellation', () => {
  const { panel } = mount()
  panel.dispatchEvent(new MouseEvent('click', { clientX: 1, clientY: 1 }))
  expect(panel.open).toBe(true)
  panel.addEventListener('cancel', (e) => e.preventDefault(), { once: true })
  backdrop(panel)
  expect(panel.open).toBe(true)
  backdrop(panel)
  expect(panel.open).toBe(false)
})
it('can ignore backdrop clicks while keeping a close action', () => {
  const { panel } = mount()
  root.dataset.outside = 'false'
  backdrop(panel)
  expect(panel.open).toBe(true)
  panel.querySelector('button')!.click()
  expect(panel.open).toBe(false)
})
it('scales only the requested app shell and restores its styles on close', async () => {
  const shell = document.createElement('div')
  shell.dataset.dialogBackground = ''
  root.dataset.presentation = 'sheet'
  const { panel } = mount()
  root.before(shell)
  shell.append(root)
  const scale = () => new DOMMatrix(getComputedStyle(shell).transform).a
  expect(scale()).toBe(1)
  root.dataset.scaleBackground = 'true'
  await expect.poll(scale).toBeLessThan(1)
  expect(getComputedStyle(document.body).transform).toBe('none')
  panel.close()
  await expect.poll(() => getComputedStyle(shell).transform).toBe('none')
  shell.remove()
})
it('keeps a dragged sheet at full width unless scaleSheet is enabled', () => {
  root.dataset.presentation = 'sheet'
  const { panel } = mount()
  panel.dataset.dragging = ''
  panel.style.setProperty('--dialog-drag', '50px')
  panel.style.setProperty('--dialog-dim', '0.5')
  const transform = () => new DOMMatrix(getComputedStyle(panel).transform)
  expect(transform().f).toBe(50)
  expect(transform().a).toBe(1)
  root.dataset.scaleSheet = 'true'
  expect(transform().a).toBeCloseTo(0.96)
  expect(transform().f).toBe(50)
})
