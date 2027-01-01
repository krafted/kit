import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { LightElement, define } from '../../lib/element'
import { connectSlider, sliderClass, thumbClass, type SliderSize } from '@kit/core/slider'
export class KitSlider extends LightElement {
  static properties = {
    size: {},
    tooltip: { type: Boolean },
    variant: {},
    disabled: { type: Boolean },
    min: { type: Number },
    max: { type: Number },
    step: {},
    stops: { type: Array },
    valueText: {},

    name: {},
    value: { type: Number },
  }
  declare size?: SliderSize
  declare tooltip?: boolean
  declare variant?: 'default' | 'scrubber'
  declare disabled?: boolean
  declare min?: number
  declare max?: number
  declare step?: number | string
  declare stops?: readonly number[]
  declare valueText?: string
  declare name?: string
  private initialValue?: number
  get value() {
    return this.querySelector('input')?.valueAsNumber ?? this.initialValue
  }
  set value(next: number | undefined) {
    const input = this.querySelector('input')
    if (input) input.value = String(next ?? '')
    else this.initialValue = next
  }
  protected render() {
    return html`<span
      class=${sliderClass}
      data-stops=${ifDefined(this.stops?.join(','))}
      data-value=${ifDefined(this.value)}
      ?data-value-tooltip=${this.tooltip}
      data-variant=${ifDefined(this.variant)}
      data-size=${this.size ?? 'md'}
    >
      <input
        type="range"
        min=${ifDefined(this.min)}
        max=${ifDefined(this.max)}
        step=${ifDefined(this.step)}
        aria-valuetext=${ifDefined(this.valueText)}
        aria-label=${ifDefined(this.label)}
        aria-describedby=${ifDefined(this.descriptionId)}
        name=${ifDefined(this.name)}
        value=${ifDefined(this.initialValue)}
        ?disabled=${this.disabled} />
      <span class="kit-slider-track" aria-hidden="true"></span
      ><span class=${thumbClass} aria-hidden="true"></span
    ></span>`
  }
  protected firstUpdated() {
    this.transparent()
  }
  protected connect() {
    return connectSlider(this.querySelector('span')!)
  }
  focus(options?: FocusOptions) {
    this.querySelector('input')?.focus(options)
  }
}
define('kit-slider', KitSlider)
declare global {
  interface HTMLElementTagNameMap {
    'kit-slider': KitSlider
  }
}
