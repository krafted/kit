import { html } from 'lit'
import { LightElement, define } from '../../lib/element'
import { classes, connectTruncate, type TruncateOptions } from '@kit/core/truncate'

export class KitTruncate extends LightElement {
  static properties = { variant: { type: String }, position: { type: String } }
  declare variant?: TruncateOptions['variant']
  declare position?: TruncateOptions['position']
  protected updated() {
    this.attrs({ 'data-truncate-variant': this.variant, 'data-truncate-position': this.position })
  }
  protected render() {
    return html`<span class=${classes.track}><span></span></span>`
  }
  protected firstUpdated() {
    this.classes(classes.root)
    this.project(this.lastElementChild!.firstElementChild!)
  }
  protected connect() {
    return connectTruncate(this)
  }
}
define('kit-truncate', KitTruncate)

declare global {
  interface HTMLElementTagNameMap {
    'kit-truncate': KitTruncate
  }
}
