import { it, expect, afterEach } from 'vitest'
import { connectTable, classes } from './table'
let cleanup: () => void
function setup() {
  const table = document.body.appendChild(document.createElement('table'))
  table.dataset.table = ''
  table.className = classes.root
  table.innerHTML =
    '<thead><tr><th>Name</th><th>Action</th></tr></thead><tbody><tr><td>A</td><td><button>Edit</button></td></tr><tr><td>B</td><td><button disabled>Edit</button></td></tr></tbody>'
  const stop = connectTable(table)
  cleanup = () => {
    stop()
    table.remove()
  }
  return table
}
afterEach(() => cleanup())
it('uses native cells, flush edges and independent column and row highlights', () => {
  const table = setup()
  const header = table.rows[0].cells[0]
  expect(getComputedStyle(header).paddingInlineStart).toBe('0px')
  header.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true }))
  expect(table.dataset.tableActive).toBe('column')
  const [enabled, disabled] = table.querySelectorAll('button')
  enabled.focus()
  expect(table.dataset.tableActive).toBe('row')
  disabled.focus()
  expect(document.activeElement).toBe(enabled)
  enabled.blur()
  expect(table.dataset.tableActive).toBeUndefined()
})
it('tracks a captured touch by its coordinates and releases it on cancellation', () => {
  const table = setup()
  const header = table.rows[0].cells[0]
  const { x, y } = table.rows[1].cells[0].getBoundingClientRect()
  const event = { bubbles: true, pointerType: 'touch', clientX: x + 2, clientY: y + 2 }
  header.dispatchEvent(new PointerEvent('pointermove', event))
  expect(table.dataset.tableActive).toBe('row')
  header.dispatchEvent(new PointerEvent('pointercancel', event))
  expect(table.dataset.tableActive).toBeUndefined()
  table.dataset.highlight = 'none'
  header.dispatchEvent(new PointerEvent('pointerdown', event))
  expect(table.dataset.tableActive).toBeUndefined()
})
