import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import {
  classes,
  placement,
  connectTrail,
  type TrailOptions,
  type SegmentOptions,
} from '@kit/core/turn-trail'
type Attributes = { className?: string; descriptionId?: string }
function Root(
  {
    viewportId,
    side,
    align,
    label = 'Chat turns',
    onTurnSelect,
    className = '',
    descriptionId,
  }: TrailOptions & Attributes,
  ...children: unknown[]
) {
  let dispose: (() => void) | undefined
  function mount(node?: Element) {
    dispose?.()
    if (node) dispose = connectTrail(node as HTMLElement, (value) => onTurnSelect?.(value))
  }
  return html`<nav
    ${ref(mount)}
    aria-label=${label}
    aria-describedby=${ifDefined(descriptionId)}
    class=${classes.root + ' ' + className}
    data-turn-trail
    data-viewport=${viewportId}
    data-side=${placement({ side, align }).side}
    data-align=${placement({ side, align }).align}
  >
    ${children}
  </nav>`
}
function Segment(
  {
    value,
    label,
    size,
    disabled,
    className = '',
    descriptionId,
  }: SegmentOptions & Attributes & { disabled?: boolean },
  preview?: unknown,
) {
  return html`<button
    type="button"
    ?disabled=${disabled}
    aria-label=${label}
    aria-describedby=${ifDefined(descriptionId)}
    class=${classes.segment + ' ' + className}
    data-value=${value}
    data-size=${ifDefined(size)}
  >
    <span popover="manual" class=${classes.preview} dir="auto">${preview ?? label}</span>
  </button>`
}
export const TurnTrail = { Root, Segment }
