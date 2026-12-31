import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { LightElement, define } from '../../lib/element'
import { connectToggle, toggleClass, thumbClass, type ToggleSize } from '@kit/core/toggle'
export class KitToggle extends LightElement {
  static properties = {
    size: {},
    disabled: { type: Boolean },
    required: { type: Boolean },
    checked: { type: Boolean },
    name: {},
    value: {},
  }
  declare size?: ToggleSize
  declare disabled?: boolean
  declare required?: boolean
  declare name?: string
  declare value?: string
  private initialChecked = false
  get checked(): boolean {
    return this.querySelector('input')?.checked ?? this.initialChecked
  }
  set checked(value: boolean) {
    const input = this.querySelector('input')
    if (input) input.checked = value
    else this.initialChecked = value
  }
  protected render() {
    return html`<span class=${toggleClass} data-size=${this.size ?? 'md'}>
      <input
        type="checkbox"
        role="switch"
        aria-label=${ifDefined(this.label)}
        aria-describedby=${ifDefined(this.descriptionId)}
        name=${ifDefined(this.name)}
        value=${this.value ?? 'on'}
        ?checked=${this.initialChecked}
        ?disabled=${this.disabled}
        ?required=${this.required} />
      <span class=${thumbClass} aria-hidden="true"></span
    ></span>`
  }
  protected firstUpdated() {
    this.transparent()
  }
  protected connect() {
    return connectToggle(this.querySelector('span')!)
  }
  focus(options?: FocusOptions) {
    this.querySelector('input')?.focus(options)
  }
}
define('kit-toggle', KitToggle)
declare global {
  interface HTMLElementTagNameMap {
    'kit-toggle': KitToggle
  }
}
