import '../kbd/kbd'
import { KitElement, LightElement, define } from '../../lib/element'
import { html, nothing, svg } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { actionAttributes, submitOnEnter } from '@kit/core/keyboard'
import { composerPrompt, boxClass, observeLayout } from '@kit/core/layout'
import { contextRing, contextLabel, type ContextUsage } from '@kit/core/layout'
import '@kit/core/composer.css'

export class KitComposer extends LightElement {
  static properties = {
    suggestion: {},
    typeToFocus: { type: Boolean, attribute: 'type-to-focus' },
    size: {},
    glow: { type: Boolean },
    working: { type: Boolean },
  }
  declare suggestion?: string
  declare typeToFocus?: boolean
  declare size?: 'default' | 'compact'
  declare glow?: boolean
  declare working?: boolean
  protected render() {
    return html`<form
      class="ak-composer"
      data-suggestion=${ifDefined(this.suggestion)}
      data-type-to-focus=${String(!!this.typeToFocus)}
      data-size=${ifDefined(this.size)}
      data-glow=${ifDefined(this.glow)}
      data-working=${ifDefined(this.working)}
      aria-label=${this.label ?? 'Composer'}
    ></form>`
  }
  protected firstUpdated() {
    this.transparent()
    this.project(this.lastElementChild!)
  }
  protected updated() {
    this.querySelectorAll<KitComposerAction | KitComposerInput>(
      'kit-composer-action, kit-composer-input',
    ).forEach((action) => (action.working = !!this.working))
  }
  protected connect() {
    return observeLayout(this.querySelector('form')!)
  }
}
export class KitComposerAddon extends KitElement {
  protected firstUpdated() {
    this.classes('ak-addon')
  }
}
export class KitComposerBox extends KitElement {
  // The halo inherits the box radius. A slot would reset it to the slot's own radius.
  protected createRenderRoot() {
    return this
  }
  protected render() {
    return html`<span class="ak-halo" aria-hidden="true"
        ><span><span class="ak-flare"></span></span></span
      ><span class="ak-completion" aria-hidden="true"
        ><span></span><kit-kbd .keys=${['Tab']}></kit-kbd
      ></span>`
  }
  protected firstUpdated() {
    this.classes(boxClass)
  }
}
export class KitComposerToolbar extends KitElement {
  protected firstUpdated() {
    this.classes('ak-bar')
  }
}
export class KitComposerInput extends LightElement {
  static properties = { working: { type: Boolean }, disabled: { type: Boolean }, name: {}, placeholder: {} }
  declare disabled?: boolean
  declare working?: boolean
  declare name?: string
  declare placeholder?: string
  protected firstUpdated() {
    this.transparent()
  }
  connectedCallback() {
    super.connectedCallback()
    this.working = this.closest<KitComposer>('kit-composer')?.working
  }
  focus(options?: FocusOptions) {
    this.querySelector('textarea')?.focus(options)
  }
  private get fieldLabel() {
    return this.label ?? 'Message'
  }
  protected render() {
    return html`<textarea
      aria-label=${this.fieldLabel}
      name=${this.name ?? 'message'}
      aria-describedby=${ifDefined(this.descriptionId)}
      placeholder=${this.placeholder ?? composerPrompt(!!this.working)}
      ?disabled=${this.disabled}
      @keydown=${submitOnEnter}
    ></textarea>`
  }
}
export class KitComposerAction extends LightElement {
  static properties = { disabled: { type: Boolean }, working: { type: Boolean } }
  declare disabled?: boolean
  declare working?: boolean
  private custom = false
  connectedCallback() {
    super.connectedCallback()
    this.working = this.closest<KitComposer>('kit-composer')?.working
  }
  protected willUpdate() {
    super.willUpdate()
    if (!this.hasUpdated) this.custom = !!this.firstElementChild
  }
  protected firstUpdated() {
    this.transparent()
    this.project(this.lastElementChild!)
  }
  private activate(event: MouseEvent) {
    if (!this.working) return
    // A synchronous stop listener can switch this button to submit before click's default action.
    event.preventDefault()
    this.emit('stop')
  }
  protected render() {
    const attrs = actionAttributes(!!this.working)
    return html`<button
      class="ak-action"
      aria-label=${this.label ?? attrs['aria-label']}
      aria-describedby=${ifDefined(this.descriptionId)}
      ?disabled=${this.disabled}
      @click=${this.activate}
      type=${attrs.type}
    >
      ${this.custom ? nothing : glyph(!!this.working)}
    </button>`
  }
}
export class KitComposerContext extends LightElement {
  static properties = { usage: { attribute: false } }
  declare usage: ContextUsage
  protected render() {
    if (!this.usage) return nothing
    return html`<button
      type="button"
      class="ak-context"
      aria-label=${this.label ?? contextLabel(this.usage)}
      aria-describedby=${ifDefined(this.descriptionId)}
      aria-expanded="false"
      data-context-usage=${JSON.stringify(this.usage)}
    >
      <i style=${'background:' + contextRing(this.usage)}></i>
    </button>`
  }
}
define('kit-composer-context', KitComposerContext)
define('kit-composer', KitComposer)
define('kit-composer-addon', KitComposerAddon)
define('kit-composer-box', KitComposerBox)
define('kit-composer-toolbar', KitComposerToolbar)
define('kit-composer-input', KitComposerInput)
define('kit-composer-action', KitComposerAction)
function glyph(stop: boolean) {
  return html`<svg aria-hidden="true" viewBox="0 0 16 16">
    ${stop ? svg`<rect x="2.5" y="2.5" width="11" height="11" rx="1.4" fill="currentColor" />` : svg`<path d="M8 14V2m-5 5 5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />`}
  </svg>`
}

declare global {
  interface HTMLElementTagNameMap {
    'kit-composer-context': KitComposerContext
    'kit-composer': KitComposer
    'kit-composer-addon': KitComposerAddon
    'kit-composer-box': KitComposerBox
    'kit-composer-toolbar': KitComposerToolbar
    'kit-composer-input': KitComposerInput
    'kit-composer-action': KitComposerAction
  }
}
