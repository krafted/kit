import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classes, connectSegments, type SegmentOptions } from '@kit/core/segmented-control'
type Options = { label?: string; descriptionId?: string; className?: string }
function Root(p: SegmentOptions & Options, ...children: unknown[]) {
  let release: (() => void) | undefined
  function mount(node?: Element) {
    release?.()
    if (node) release = connectSegments(node as HTMLElement, (v) => p.onValueChange?.(v))
  }
  return html`<div
    role="radiogroup"
    data-segments
    aria-label=${ifDefined(p.label)}
    aria-describedby=${ifDefined(p.descriptionId)}
    data-default=${ifDefined(p.defaultValue)}
    data-value=${ifDefined(p.value)}
    class=${classes.root + ' ' + (p.className ?? '')}
    ${ref(mount)}
  >
    ${children}
  </div>`
}
function Item(p: Options & { value: string; disabled?: boolean }, ...children: unknown[]) {
  return html`<button
    type="button"
    role="radio"
    aria-checked="false"
    tabindex="-1"
    aria-label=${ifDefined(p.label)}
    aria-describedby=${ifDefined(p.descriptionId)}
    value=${p.value}
    ?disabled=${p.disabled}
    class=${classes.item + ' ' + (p.className ?? '')}
  >
    ${children}
  </button>`
}
export const SegmentedControl = { Root, Item }
