import { KitElement, define } from '../../lib/element'
import { glassClass, connectGlass } from '@kit/core/glass'
export class KitGlass extends KitElement {
  protected createRenderRoot() {
    // Keep the refraction layer in the same tree so it inherits the surface radius.
    return this
  }
  protected render() {
    return null
  }
  protected firstUpdated() {
    this.style.display ||= 'block'
    this.classes(glassClass)
  }
  protected connect() {
    return connectGlass(this)
  }
}
define('kit-glass', KitGlass)

declare global {
  interface HTMLElementTagNameMap {
    'kit-glass': KitGlass
  }
}
