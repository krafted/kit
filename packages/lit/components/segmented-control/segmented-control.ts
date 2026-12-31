import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { KitElement, LightElement, define } from '../../lib/element'
import { classes, segmentClass, connectSegments } from '@kit/core/segmented-control'
export class KitSegmentedControl extends KitElement {
  static properties = { material: {}, value: {}, defaultValue: { attribute: 'default-value' } }
  declare value?: string
  declare material?: 'glass' | 'flat'
  declare defaultValue?: string
  protected firstUpdated() {
    this.attrs({ role: 'radiogroup', 'data-segments': '' })
  }
  protected updated() {
    this.classes(segmentClass(this.material))
    this.attrs({
      'aria-label': this.label,
      'aria-describedby': this.descriptionId,
      'data-default': this.defaultValue,
      'data-value': this.value,
    })
  }
  protected connect() {
    return connectSegments(this, (v) => this.emit('value-change', v))
  }
}
export class KitSegment extends LightElement {
  static properties = { value: {}, disabled: { type: Boolean } }
  declare value: string
  declare disabled?: boolean
  protected firstUpdated() {
    this.transparent()
    this.project(this.lastElementChild!)
  }
  protected render() {
    return html`<button
      type="button"
      role="radio"
      aria-checked="false"
      tabindex="-1"
      aria-label=${ifDefined(this.label)}
      aria-describedby=${ifDefined(this.descriptionId)}
      value=${this.value}
      ?disabled=${this.disabled}
      class=${classes.item}
    ></button>`
  }
}
define('kit-segmented-control', KitSegmentedControl)
define('kit-segment', KitSegment)

declare global {
  interface HTMLElementTagNameMap {
    'kit-segmented-control': KitSegmentedControl
    'kit-segment': KitSegment
  }
}
