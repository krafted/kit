import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { KitElement, LightElement, define } from '../../lib/element'
import { classes, placement, connectTrail, type TrailOptions } from '@kit/core/turn-trail'
export class KitTurnTrail extends KitElement {
  static properties = { viewportId: { attribute: 'viewport-id' }, side: {}, align: {} }
  declare viewportId: string
  declare side: TrailOptions['side']
  declare align: TrailOptions['align']
  protected firstUpdated() {
    this.classes(classes.root)
    this.attrs({ role: 'navigation', 'data-turn-trail': '' })
  }
  protected updated() {
    const { side, align } = placement(this)
    if (this.dataset.viewport !== this.viewportId) this.attrs({ 'data-viewport': this.viewportId })
    this.attrs({
      'aria-label': this.label ?? 'Chat turns',
      'aria-describedby': this.descriptionId,

      'data-side': side,
      'data-align': align,
    })
  }
  protected connect() {
    return connectTrail(this, (v) => this.emit('turn-select', v))
  }
}
export class KitTurnSegment extends LightElement {
  static properties = { value: {}, size: { type: Number }, disabled: { type: Boolean } }
  declare value: string
  declare size?: number
  declare disabled?: boolean
  protected firstUpdated() {
    this.transparent()
    const preview = this.querySelector('[data-preview-label]')!
    this.project(preview)
    if (!preview.hasChildNodes()) preview.textContent = this.label ?? this.value
  }
  protected render() {
    return html`<button
      type="button"
      ?disabled=${this.disabled}
      aria-label=${this.label ?? this.value}
      aria-describedby=${ifDefined(this.descriptionId)}
      class=${classes.segment}
      data-value=${this.value}
      data-size=${ifDefined(this.size)}
    >
      <span popover="manual" class=${classes.preview} dir="auto"><span data-preview-label></span></span>
    </button>`
  }
}
define('kit-turn-trail', KitTurnTrail)
define('kit-turn-segment', KitTurnSegment)

declare global {
  interface HTMLElementTagNameMap {
    'kit-turn-trail': KitTurnTrail
    'kit-turn-segment': KitTurnSegment
  }
}
