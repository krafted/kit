import { KitMenu } from '../menu/menu'
import { KitElement, define } from '../../lib/element'
export class KitContextMenu extends KitMenu {}
export class KitContextMenuTrigger extends KitElement {
  protected firstUpdated() {
    this.attrs({ tabindex: 0, role: 'button', 'aria-haspopup': 'menu', 'data-context-trigger': '' })
  }
  protected updated() {
    if (this.label) this.ariaLabel = this.label
  }
}
define('kit-context-menu', KitContextMenu)
define('kit-context-menu-trigger', KitContextMenuTrigger)

declare global {
  interface HTMLElementTagNameMap {
    'kit-context-menu': KitContextMenu
    'kit-context-menu-trigger': KitContextMenuTrigger
  }
}
