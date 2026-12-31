import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { KitElement, LightElement, define } from '../../lib/element'
import { KitButton } from '../button/button'
import { classes, connectMenu } from '@kit/core/menu'

export class KitMenu extends KitElement {
  protected firstUpdated() {
    this.classes(classes.root)
  }
  protected render() {
    return html`<slot @slotchange=${this.reconnect}></slot>`
  }
  protected connect() {
    if (!this.querySelector('[aria-haspopup="menu"]') || !this.querySelector('[role="menu"]')) return
    return connectMenu(this)
  }
}
export class KitMenuTrigger extends KitButton {
  constructor() {
    super()
    this.hasPopup = 'menu'
  }
}
export class KitMenuIcon extends KitElement {
  protected firstUpdated() {
    this.attrs({ 'data-menu-icon': '', 'aria-hidden': true })
  }
}
export class KitMenuContent extends LightElement {
  static properties = { side: {} }
  declare side?: 'center' | 'top' | 'bottom'
  protected firstUpdated() {
    this.project(this.lastElementChild!)
    this.classes(classes.content)
    this.attrs({ 'data-kit-menu': '', role: 'menu', popover: 'auto', tabindex: -1 })
  }
  protected render() {
    return html`<span data-menu-list></span>`
  }
  protected updated() {
    this.attrs({ 'data-side': this.side })
    if (this.label) this.ariaLabel = this.label
  }
}
export class KitMenuItem extends LightElement {
  static properties = { checked: { type: Boolean }, intent: {}, disabled: { type: Boolean } }
  declare checked?: boolean
  declare intent?: 'default' | 'destructive'
  declare disabled?: boolean
  protected firstUpdated() {
    this.transparent()
    this.project(this.lastElementChild!)
  }
  protected render() {
    return html`<button
      type="button"
      role=${this.checked == null ? 'menuitem' : 'menuitemradio'}
      data-intent=${ifDefined(this.intent)}
      aria-checked=${ifDefined(this.checked)}
      tabindex="-1"
      class=${classes.item}
      aria-label=${ifDefined(this.label)}
      aria-describedby=${ifDefined(this.descriptionId)}
      ?disabled=${this.disabled}
    ></button>`
  }
}
export class KitMenuRadioItem extends KitMenuItem {
  constructor() {
    super()
    this.checked = false
  }
}
export class KitMenuSeparator extends KitElement {
  protected firstUpdated() {
    this.role = 'separator'
    this.classes(classes.separator)
  }
}
define('kit-menu', KitMenu)
define('kit-menu-trigger', KitMenuTrigger)
define('kit-menu-content', KitMenuContent)
define('kit-menu-icon', KitMenuIcon)
define('kit-menu-item', KitMenuItem)
define('kit-menu-radio-item', KitMenuRadioItem)
define('kit-menu-separator', KitMenuSeparator)

declare global {
  interface HTMLElementTagNameMap {
    'kit-menu': KitMenu
    'kit-menu-trigger': KitMenuTrigger
    'kit-menu-content': KitMenuContent
    'kit-menu-icon': KitMenuIcon
    'kit-menu-item': KitMenuItem
    'kit-menu-radio-item': KitMenuRadioItem
    'kit-menu-separator': KitMenuSeparator
  }
}
