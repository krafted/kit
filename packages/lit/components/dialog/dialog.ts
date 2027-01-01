import { html, nothing } from 'lit'
import { KitElement, LightElement, define } from '../../lib/element'
import { classes, connectDialog, type DialogOptions, dialogAttrs } from '@kit/core/dialog'
export class KitDialog extends KitElement {
  static properties = {
    size: {},
    presentation: {},
    material: {},
    scaleSheet: { type: Boolean, attribute: 'scale-sheet' },
    scaleBackground: { type: Boolean, attribute: 'scale-background' },
    closeOnOutsideClick: {
      attribute: 'close-on-outside-click',
      converter: (value: string | null) => value !== 'false',
    },
  }
  declare scaleSheet?: boolean
  declare scaleBackground?: boolean
  declare material?: DialogOptions['material']
  declare size?: DialogOptions['size']
  declare presentation?: DialogOptions['presentation']
  declare closeOnOutsideClick?: boolean
  protected updated() {
    this.classes(classes.root)
    this.attrs(dialogAttrs(this))
  }
  protected connect() {
    return connectDialog(this)
  }
}
export class KitDialogTrigger extends LightElement {
  static properties = { disabled: { type: Boolean } }
  declare disabled?: boolean
  protected render() {
    return html`<button
      type="button"
      aria-haspopup="dialog"
      data-dialog-trigger=""
      ?disabled=${this.disabled}
      aria-label=${this.label ?? this.ariaLabel ?? nothing}
    ></button>`
  }
  protected firstUpdated() {
    this.transparent()
    this.project(this.querySelector('button')!)
  }
}
export class KitDialogContent extends LightElement {
  protected render() {
    return html`<dialog data-dialog-content="">
      <div data-dialog-grip="" aria-hidden="true"></div>
      <div data-dialog-edge="" aria-hidden="true"></div>
    </dialog>`
  }
  protected firstUpdated() {
    this.transparent()
    const panel = this.querySelector('dialog')!
    this.project(panel)
    panel.addEventListener('cancel', (e) => {
      if (!this.dispatchEvent(new Event('cancel', { cancelable: true }))) e.preventDefault()
    })
    panel.addEventListener('close', () => this.dispatchEvent(new Event('close')))
  }
}
export class KitDialogTitle extends LightElement {
  protected render() {
    return html`<h2 data-dialog-title=""></h2>`
  }
  protected firstUpdated() {
    this.transparent()
    this.project(this.querySelector('h2')!)
  }
}
export class KitDialogDescription extends LightElement {
  protected render() {
    return html`<p data-dialog-description=""></p>`
  }
  protected firstUpdated() {
    this.transparent()
    this.project(this.querySelector('p')!)
  }
}
export class KitDialogClose extends LightElement {
  static properties = { disabled: { type: Boolean } }
  declare disabled?: boolean
  protected render() {
    return html`<button
      type="button"
      data-dialog-close=""
      ?disabled=${this.disabled}
      aria-label=${this.label ?? this.ariaLabel ?? nothing}
    ></button>`
  }
  protected firstUpdated() {
    this.transparent()
    this.project(this.querySelector('button')!)
  }
}
define('kit-dialog', KitDialog)
define('kit-dialog-trigger', KitDialogTrigger)
define('kit-dialog-content', KitDialogContent)
define('kit-dialog-title', KitDialogTitle)
define('kit-dialog-description', KitDialogDescription)
define('kit-dialog-close', KitDialogClose)
declare global {
  interface HTMLElementTagNameMap {
    'kit-dialog': KitDialog
    'kit-dialog-trigger': KitDialogTrigger
    'kit-dialog-content': KitDialogContent
    'kit-dialog-title': KitDialogTitle
    'kit-dialog-description': KitDialogDescription
    'kit-dialog-close': KitDialogClose
  }
}
