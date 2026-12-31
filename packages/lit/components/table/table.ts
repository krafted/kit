import { KitElement, define } from '../../lib/element'
import { classes, connectTable, type TableOptions } from '@kit/core/table'
import { html } from 'lit'
export class KitTable extends KitElement {
  static properties = { density: {}, highlight: {} }
  declare density?: TableOptions['density']
  declare highlight?: TableOptions['highlight']
  protected render() {
    return html`<slot @slotchange=${this.reconnect}></slot>`
  }
  protected updated() {
    this.configure()
  }
  private options() {
    return { density: this.density ?? 'default', highlight: this.highlight ?? 'auto' }
  }
  private configure() {
    const table = this.querySelector(':scope > table')
    if (!(table instanceof HTMLTableElement)) return
    table.classList.add(...classes.root.split(' '))
    table.dataset.table = ''
    const { density, highlight } = this.options()
    table.dataset.density = density
    table.dataset.highlight = highlight
    return table
  }
  protected connect() {
    const table = this.configure()
    if (table) return connectTable(table)
  }
}
define('kit-table', KitTable)
declare global {
  interface HTMLElementTagNameMap {
    'kit-table': KitTable
  }
}
