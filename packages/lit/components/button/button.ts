import { html, nothing } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { variantOf, buttonVariants, isBlocked, type ButtonOptions } from '@kit/core/button'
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
    aria-busy=${ifDefined(p.loading)}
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
    ?disabled=${isBlocked(p)}
    @click=${p.onClick}
  >
    ${children}
  </button>`
}
function link(p: ButtonProps, children: unknown) {
  const blocked = isBlocked(p)
  return html`<a
    class=${buttonVariants(p)}
    aria-busy=${ifDefined(p.loading)}
    data-slot="button"
    data-variant=${variantOf(p)}
    role="link"
    id=${ifDefined(p.id)}
    title=${ifDefined(p.title)}
    target=${ifDefined(p.target)}
    rel=${ifDefined(p.rel)}
    aria-label=${ifDefined(p.label)}
    aria-describedby=${ifDefined(p.descriptionId)}
    aria-disabled=${ifDefined(blocked)}
    href=${blocked ? nothing : p.href}
    @click=${blocked ? nothing : p.onClick}
    >${children}</a
  >`
}
