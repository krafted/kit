import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classes, connectMenu } from '@kit/core/menu'
type Options = {
  label?: string
  descriptionId?: string
  disabled?: boolean
  className?: string
  onClick?: (event: MouseEvent) => void
}
function Root(...children: unknown[]) {
  let release: (() => void) | undefined
  function mount(node?: Element) {
    release?.()
    if (node) {
      let cancelled = false
      release = () => {
        cancelled = true
      }
      queueMicrotask(() => {
        if (!cancelled) release = connectMenu(node as HTMLElement)
      })
    }
  }
  return html`<span class=${classes.root} ${ref(mount)}>${children}</span>`
}
function Trigger(p: Options, ...children: unknown[]) {
  return html`<button
    type="button"
    aria-haspopup="menu"
    aria-label=${ifDefined(p.label)}
    aria-describedby=${ifDefined(p.descriptionId)}
    ?disabled=${p.disabled}
    class=${classes.trigger + ' ' + (p.className ?? '')}
    @click=${p.onClick}
  >
    ${children}
  </button>`
}
function Content(p: { label?: string; side?: 'top' | 'bottom' }, ...children: unknown[]) {
  return html`<span
    class=${classes.content}
    data-side=${ifDefined(p.side)}
    aria-label=${ifDefined(p.label)}
    role="menu"
    popover="auto"
    tabindex="-1"
    >${children}</span
  >`
}
function Item(p: Options & { checked?: boolean }, ...children: unknown[]) {
  return html`<button
    type="button"
    role=${p.checked === undefined ? 'menuitem' : 'menuitemradio'}
    aria-checked=${ifDefined(p.checked)}
    tabindex="-1"
    class=${classes.item + ' ' + (p.className ?? '')}
    aria-label=${ifDefined(p.label)}
    aria-describedby=${ifDefined(p.descriptionId)}
    ?disabled=${p.disabled}
    @click=${p.onClick}
  >
    ${children}
  </button>`
}
function Separator() {
  return html`<span role="separator" class=${classes.separator}></span>`
}
export const Menu = { Root, Trigger, Content, Item, RadioItem: Item, Separator }
