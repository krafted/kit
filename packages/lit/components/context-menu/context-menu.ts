import { Menu } from '../menu/menu'
import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
function Trigger(p: { label?: string; className?: string }, ...children: unknown[]) {
  return html`<span
    tabindex="0"
    role="button"
    class=${ifDefined(p.className)}
    aria-label=${ifDefined(p.label)}
    aria-haspopup="menu"
    data-context-trigger
    >${children}</span
  >`
}
export const ContextMenu = { ...Menu, Trigger }
