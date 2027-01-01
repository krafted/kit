import { html, nothing } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { LightElement, define } from '../../lib/element'
import { variantOf, buttonVariants, isBlocked, type ButtonOptions } from '@kit/core/button'
export { buttonVariants }

export class KitButton extends LightElement {
  static properties = {
    material: {},
    variant: {},
    shape: {},
    size: {},
    disabled: { type: Boolean },
    loading: { type: Boolean },
    href: {},
    target: {},
    rel: {},
    type: {},
    name: {},
    value: {},
    pressed: { attribute: 'aria-pressed' },
    hasPopup: { attribute: 'has-popup' },
  }
  declare material: ButtonOptions['material']
  declare variant: ButtonOptions['variant']
  declare shape: ButtonOptions['shape']
  declare size: ButtonOptions['size']
  declare disabled?: boolean
  declare loading?: boolean
  declare href?: string
  declare target?: string
  declare rel?: string
  declare type?: 'submit' | 'reset' | 'button'
  declare name?: string
  declare value?: string
  declare pressed?: 'true' | 'false' | 'mixed'
  declare hasPopup?: string
  private control?: HTMLElement

  protected updated() {
    this.transparent()
    const control = this.lastElementChild as HTMLElement
    if (this.control && this.control !== control) control.append(...this.control.childNodes)
    this.control = control
    this.project(control)
  }
  focus(options?: FocusOptions) {
    this.control?.focus(options)
  }
  click() {
    this.control?.click()
  }
  protected activate(e: MouseEvent) {
    if (isBlocked(this)) {
      e.preventDefault()
      e.stopPropagation()
    }
  }
  private get stylesForControl() {
    const { material, variant, size, shape, disabled, loading } = this
    return buttonVariants({ material, variant, size, shape, disabled, loading })
  }
  protected render() {
    if (this.href != null) return this.link()
    return html`<button
      class=${this.stylesForControl}
      aria-busy=${ifDefined(this.loading)}
      data-slot="button"
      data-variant=${variantOf(this)}
      type=${this.type ?? 'button'}
      name=${ifDefined(this.name)}
      value=${ifDefined(this.value)}
      aria-label=${ifDefined(this.label)}
      aria-describedby=${ifDefined(this.descriptionId)}
      aria-haspopup=${ifDefined(this.hasPopup)}
      aria-pressed=${ifDefined(this.pressed)}
      ?disabled=${isBlocked(this)}
      @click=${this.activate}
    ></button>`
  }
  private link() {
    const blocked = isBlocked(this)
    return html`<a
      class=${this.stylesForControl}
      aria-busy=${ifDefined(this.loading)}
      data-slot="button"
      data-variant=${variantOf(this)}
      role="link"
      target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel)}
      aria-label=${ifDefined(this.label)}
      aria-describedby=${ifDefined(this.descriptionId)}
      aria-haspopup=${ifDefined(this.hasPopup)}
      aria-disabled=${ifDefined(blocked)}
      href=${blocked ? nothing : this.href}
      @click=${this.activate}
    ></a>`
  }
}
define('kit-button', KitButton)

declare global {
  interface HTMLElementTagNameMap {
    'kit-button': KitButton
  }
}
