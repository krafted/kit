import { LightElement, define } from '../../lib/element'
import { classes, keycaps, type KbdOptions } from '@kit/core/kbd'
import { html } from 'lit'
import { styleMap } from 'lit/directives/style-map.js'

export class KitKbd extends LightElement {
  static properties = { keys: { type: Array }, icons: { attribute: false } }
  declare keys: KbdOptions['keys']
  declare icons: KbdOptions['icons']
  constructor() {
    super()
    this.keys = []
  }
  protected updated() {
    this.classes(classes.group)
    this.attrs({ 'data-kbd': '', role: 'group', 'aria-label': this.label ?? this.keys.join(' + ') })
  }
  protected render() {
    return keycaps(this).map(
      (cap) =>
        html`<kbd class=${classes.key}
          >${cap.mask ? html`<i role="img" aria-label=${cap.label} style=${styleMap({ '--glyph': cap.mask })}></i>` : cap.text}</kbd
        >`,
    )
  }
}
define('kit-kbd', KitKbd)

declare global {
  interface HTMLElementTagNameMap {
    'kit-kbd': KitKbd
  }
}
