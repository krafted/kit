import { html } from 'lit'
import { LightElement, define } from '../../lib/element'
import { classes, connectShimmer } from '@kit/core/shimmer'
export class KitShimmer extends LightElement {
  static properties = { speed: { type: Number } }
  declare speed?: number
  protected render() {
    return html`<span data-shimmer-band><span data-shimmer-text></span></span>`
  }
  protected firstUpdated() {
    this.classes(classes.root)
    this.project(this.lastElementChild!.firstElementChild!)
  }
  protected updated() {
    this.attrs({ 'data-shimmer-speed': this.speed })
  }
  protected connect() {
    return connectShimmer(this)
  }
}
define('kit-shimmer', KitShimmer)

declare global {
  interface HTMLElementTagNameMap {
    'kit-shimmer': KitShimmer
  }
}
