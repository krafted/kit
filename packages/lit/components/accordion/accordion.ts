import { html } from 'lit'
import { KitElement, LightElement, define } from '../../lib/element'
import { classes, connectAccordion, type AccordionOptions } from '@kit/core/accordion'
export class KitAccordion extends KitElement {
  static properties = { mode: {} }
  declare mode?: AccordionOptions['mode']
  protected updated() {
    this.classes(classes.root)
    this.attrs({ 'data-accordion': this.mode ?? 'single' })
  }
  protected connect() {
    return connectAccordion(this)
  }
}
export class KitAccordionItem extends LightElement {
  static properties = {
    disabled: { type: Boolean },
    defaultOpen: { attribute: 'default-open', type: Boolean },
  }
  declare disabled?: boolean
  declare defaultOpen?: boolean
  protected render() {
    return html`<details data-accordion-item="" data-default-open=${String(this.defaultOpen ?? false)}>
      <summary aria-disabled=${String(!!this.disabled)} tabindex=${this.disabled ? -1 : 0}>
        <span data-accordion-label="">${this.label}</span>
      </summary>
      <div data-accordion-body=""></div>
    </details>`
  }
  protected firstUpdated() {
    this.transparent()
    this.project(this.querySelector('[data-accordion-body]')!)
    this.querySelector('details')!.addEventListener('toggle', (e) =>
      this.dispatchEvent(new ToggleEvent('toggle', e)),
    )
  }
}
define('kit-accordion', KitAccordion)
define('kit-accordion-item', KitAccordionItem)
declare global {
  interface HTMLElementTagNameMap {
    'kit-accordion': KitAccordion
    'kit-accordion-item': KitAccordionItem
  }
}
