import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { badgeVariants, type BadgeOptions } from '@kit/core/badge'
export function Badge(props: BadgeOptions & { className?: string; label?: string }, children: unknown) {
  return html`<span
    aria-label=${ifDefined(props.label)}
    class=${badgeVariants(props) + ' ' + (props.className ?? '')}
    >${children}</span
  >`
}
