import { html } from 'lit'
import { KitElement, LightElement, define } from '../../lib/element'
import { classes, connectTooltip, type TooltipOptions } from '@kit/core/tooltip'
export class KitTooltip extends KitElement {
  protected firstUpdated() {
    this.classes(classes.root)
  }
  protected connect() {
    return connectTooltip(this)
  }
}
export class KitTooltipContent extends LightElement {
  static properties = {
    side: {},
    align: {},
    sideOffset: { attribute: 'side-offset', type: Number },
    alignOffset: { attribute: 'align-offset', type: Number },
  }
  declare side: TooltipOptions['side']
  declare align: TooltipOptions['align']
  declare sideOffset?: number
  declare alignOffset?: number
  protected render() {
    return html`<span data-tip-label></span>`
  }
  protected firstUpdated() {
    this.classes(classes.content)
    this.attrs({ 'data-kit-tip': '', role: 'tooltip', popover: 'manual' })
    this.project(this.lastElementChild!)
  }
  protected updated() {
    this.attrs({
      'data-side': this.side,
      'data-align': this.align,
      'data-side-offset': this.sideOffset,
      'data-align-offset': this.alignOffset,
    })
    if (this.label) this.ariaLabel = this.label
  }
}
define('kit-tooltip', KitTooltip)
define('kit-tooltip-content', KitTooltipContent)

declare global {
  interface HTMLElementTagNameMap {
    'kit-tooltip': KitTooltip
    'kit-tooltip-content': KitTooltipContent
  }
}
