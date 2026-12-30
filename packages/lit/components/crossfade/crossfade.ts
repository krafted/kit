import { html } from 'lit'
import { LightElement, define } from '../../lib/element'
import { classes, connectCrossfade } from '@kit/core/crossfade'
export class KitCrossfade extends LightElement {
  static properties = { duration: { type: Number }, text: {} }
  declare duration?: number
  declare text?: string
  protected render() {
    return html`<span data-crossfade-current></span>`
  }
  protected firstUpdated() {
    this.classes(classes.root)
    this.project(this.lastElementChild!)
  }
  protected updated() {
    this.attrs({ 'data-crossfade-duration': this.duration })
    if (this.text != null) this.querySelector('[data-crossfade-current]')!.textContent = this.text
  }
  protected connect() {
    return connectCrossfade(this)
  }
}
define('kit-crossfade', KitCrossfade)

declare global {
  interface HTMLElementTagNameMap {
    'kit-crossfade': KitCrossfade
  }
}
