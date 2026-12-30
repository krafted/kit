import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classes, connectTooltip, type TooltipOptions } from '@kit/core/tooltip'
type Props = { className?: string; id?: string; label?: string }
function Root(...children: unknown[]) {
  let release: (() => void) | undefined
  function mount(node?: Element) {
    release?.()
    if (node) release = connectTooltip(node as HTMLElement)
  }
  return html`<span class=${classes.root} ${ref(mount)}>${children}</span>`
}
function Content(p: Props & TooltipOptions, ...children: unknown[]) {
  return html`<span
    class=${classes.content + ' ' + (p.className ?? '')}
    data-kit-tip
    role="tooltip"
    popover="manual"
    id=${ifDefined(p.id)}
    aria-label=${ifDefined(p.label)}
    data-side=${ifDefined(p.side)}
    data-align=${ifDefined(p.align)}
    data-side-offset=${ifDefined(p.sideOffset)}
    data-align-offset=${ifDefined(p.alignOffset)}
    ><span data-tip-label>${children}</span></span
  >`
}
export const Tooltip = { Root, Content }
