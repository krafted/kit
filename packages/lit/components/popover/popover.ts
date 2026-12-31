import { html } from 'lit'
import { KitElement, LightElement, define } from '../../lib/element'
import { classes, connectPopover, type PopoverOptions } from '@kit/core/popover'
export class KitPopover extends KitElement {
  protected firstUpdated() {
    this.classes(classes.root)
  }
  protected connect() {
    return connectPopover(this)
  }
}
export class KitPopoverContent extends LightElement {
  static properties = {
    side: {},
    align: {},
    activation: {},
    sideOffset: { attribute: 'side-offset', type: Number },
    alignOffset: { attribute: 'align-offset', type: Number },
  }
  declare side: PopoverOptions['side']
  declare align: PopoverOptions['align']
  declare activation: PopoverOptions['activation']
  declare sideOffset?: number
  declare alignOffset?: number
  protected render() {
    return html`<span data-popover-body></span>`
  }
  protected firstUpdated() {
    this.classes(classes.content)
    this.attrs({ 'data-kit-popover': '', role: 'region', popover: 'auto' })
    this.project(this.lastElementChild!)
  }
  protected updated() {
    this.attrs({
      'data-side': this.side,
      'data-align': this.align,
      'data-activation': this.activation,
      'data-side-offset': this.sideOffset,
      'data-align-offset': this.alignOffset,
    })
    if (this.label) this.ariaLabel = this.label
  }
}
define('kit-popover', KitPopover)
define('kit-popover-content', KitPopoverContent)

declare global {
  interface HTMLElementTagNameMap {
    'kit-popover': KitPopover
    'kit-popover-content': KitPopoverContent
  }
}
