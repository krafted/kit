import { classes, keycaps, type KbdOptions } from '@kit/core/kbd'
import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { styleMap } from 'lit/directives/style-map.js'
export function Kbd(props: KbdOptions & { className?: string }) {
  return html`<span
    data-kbd
    role="group"
    aria-label=${ifDefined(props.label)}
    class=${classes.group + ' ' + (props.className ?? '')}
    >${keycaps(props).map((cap) => html`<kbd class=${classes.key}>${cap.mask ? html`<i role="img" aria-label=${cap.label} style=${styleMap({ '--glyph': cap.mask })}></i>` : cap.text}</kbd>`)}</span
  >`
}
