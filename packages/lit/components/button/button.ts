import { html, nothing } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { variantOf, buttonVariants, type ButtonOptions } from '@kit/core/button'
export { buttonVariants }
export type ButtonProps = ButtonOptions & {
  hasPopup?: 'menu' | 'dialog' | 'listbox' | 'tree' | 'grid'
  href?: string
  target?: string
  rel?: string
  className?: string
  label?: string
  descriptionId?: string
  title?: string
  id?: string
  type?: 'button' | 'submit' | 'reset'
  name?: string
  value?: string
  onClick?: (event: MouseEvent) => void
}
export function Button(p: ButtonProps, children: unknown) {
  if (p.href !== undefined) return link(p, children)
  return html`<button
    class=${buttonVariants(p)}
    data-slot="button"
    data-variant=${variantOf(p)}
    id=${ifDefined(p.id)}
    title=${ifDefined(p.title)}
    type=${p.type ?? 'button'}
    name=${ifDefined(p.name)}
    value=${ifDefined(p.value)}
    aria-label=${ifDefined(p.label)}
    aria-describedby=${ifDefined(p.descriptionId)}
    aria-haspopup=${ifDefined(p.hasPopup)}
    ?disabled=${p.disabled}
    @click=${p.onClick}
  >
    ${children}
  </button>`
}
function link(p: ButtonProps, children: unknown) {
  return html`<a
    class=${buttonVariants(p)}
    data-slot="button"
    data-variant=${variantOf(p)}
    role="link"
    id=${ifDefined(p.id)}
    title=${ifDefined(p.title)}
    target=${ifDefined(p.target)}
    rel=${ifDefined(p.rel)}
    aria-label=${ifDefined(p.label)}
    aria-describedby=${ifDefined(p.descriptionId)}
    aria-disabled=${ifDefined(p.disabled)}
    href=${p.disabled ? nothing : p.href}
    @click=${p.disabled ? nothing : p.onClick}
    >${children}</a
  >`
}
