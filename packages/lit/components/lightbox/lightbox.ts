import { html } from 'lit'
import { KitElement, LightElement, define } from '../../lib/element'
import { classes, connectLightbox, trigger, type MediaProps } from '@kit/core/lightbox'
export class KitLightbox extends KitElement {
  protected firstUpdated() {
    this.classes(classes.root)
    this.setAttribute('role', 'group')
  }
  protected connect() {
    return connectLightbox(this)
  }
}
export class KitLightboxTrigger extends LightElement {
  static properties = { src: {}, alt: {}, kind: {}, poster: {} }
  declare src: string
  declare alt: string
  declare kind: MediaProps['kind']
  declare poster?: string
  protected render() {
    return html`<button type="button" class=${classes.trigger}></button>`
  }
  protected firstUpdated() {
    this.transparent()
    this.project(this.lastElementChild!)
  }
  protected updated() {
    const button = this.querySelector('button')!
    for (const [key, value] of Object.entries(trigger(this))) {
      if (value == null) button.removeAttribute(key)
      else button.setAttribute(key, value)
    }
  }
}
define('kit-lightbox', KitLightbox)
define('kit-lightbox-trigger', KitLightboxTrigger)
declare global {
  interface HTMLElementTagNameMap {
    'kit-lightbox': KitLightbox
    'kit-lightbox-trigger': KitLightboxTrigger
  }
}
