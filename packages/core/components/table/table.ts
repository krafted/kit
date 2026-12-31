import '../../theme.css'
import { classes } from './table.gen'
import './table.gen.css'
export { classes }
export type TableOptions = {
  density?: 'compact' | 'default' | 'spacious'
  highlight?: 'auto' | 'row' | 'column' | 'none'
}
function currentAxis(table: HTMLTableElement, cell: HTMLTableCellElement) {
  return table.contains(cell) ? axis(table, cell) : 'none'
}
function axis(table: HTMLTableElement, cell: HTMLTableCellElement) {
  const mode = table.dataset.highlight
  if (mode && mode !== 'auto') return mode
  return defaultAxis(cell)
}
function defaultAxis(cell: HTMLTableCellElement) {
  return cell.closest('thead') ? 'column' : 'row'
}
function columnRect(cell: HTMLTableCellElement, column: boolean, box: DOMRect) {
  return column ? box : cell.parentElement!.getBoundingClientRect()
}
function position(table: HTMLTableElement, cell: HTMLTableCellElement, mode: string) {
  const bounds = table.getBoundingClientRect()
  const box = cell.getBoundingClientRect()
  const pad = parseFloat(getComputedStyle(table).getPropertyValue('--table-x'))
  const column = mode === 'column'
  const rect = columnRect(cell, column, box)
  const top = column ? 0 : rect.top - bounds.top
  const height = column ? bounds.height : rect.height
  paint(table, bounds, rect, pad, top, height)
}
function paint(
  table: HTMLTableElement,
  bounds: DOMRect,
  rect: DOMRect,
  pad: number,
  top: number,
  height: number,
) {
  const left = rect.left - bounds.left
  const right = bounds.right - rect.right
  const bleedStart = left < 1 ? pad : 0
  const bleedEnd = right < 1 ? pad : 0
  table.style.setProperty('--table-left', left - bleedStart + 'px')
  table.style.setProperty('--table-top', top + 'px')
  table.style.setProperty('--table-width', rect.width + bleedStart + bleedEnd + 'px')
  table.style.setProperty('--table-height', height + 'px')
}
function cellAt(table: HTMLTableElement, target: EventTarget | null) {
  if (!(target instanceof Element)) return
  const cell = target.closest<HTMLTableCellElement>('th,td')
  return target.closest('table') === table ? cell : undefined
}
export function connectTable(table: HTMLTableElement) {
  const controller = new AbortController()
  const { signal } = controller
  let cell: HTMLTableCellElement | null | undefined
  function clear() {
    cell = undefined
    delete table.dataset.tableActive
  }
  function update() {
    if (!cell) return

    const mode = currentAxis(table, cell)
    if (mode === 'none') return clear()
    position(table, cell, mode)
    table.dataset.tableActive = mode
  }
  function show(target: EventTarget | null) {
    const next = cellAt(table, target)
    if (cell === next) return
    cell = next
    update()
  }
  function move(e: PointerEvent) {
    if (e.pointerType === 'mouse') return show(e.target)
    show(table.ownerDocument.elementFromPoint(e.clientX, e.clientY))
  }
  const resize = new ResizeObserver(update)
  resize.observe(table)
  const changes = new MutationObserver(update)
  const attributeFilter = ['data-density', 'data-highlight']
  changes.observe(table, { attributeFilter, subtree: true, childList: true })
  table.addEventListener('pointermove', move, { signal, passive: true })
  table.addEventListener('pointerdown', move, { signal, passive: true })
  function end(e: PointerEvent) {
    if (e.pointerType !== 'mouse') clear()
  }
  table.addEventListener('pointerup', end, { signal })
  table.addEventListener('pointerleave', clear, { signal })
  table.addEventListener('pointercancel', clear, { signal })
  table.addEventListener('focusin', (e) => show(e.target), { signal })
  table.addEventListener('focusout', clear, { signal })
  return () => {
    controller.abort()
    resize.disconnect()
    changes.disconnect()
    clear()
  }
}
