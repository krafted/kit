import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classes, connectShimmer, type ShimmerOptions } from '@kit/core/shimmer'

type Options = ShimmerOptions & {
  className?: string
  dir?: 'rtl' | 'ltr' | 'auto'
  descriptionId?: string
  label?: string
  role?: string
}
export function Shimmer(props: Options, ...children: unknown[]) {
  let release: (() => void) | undefined
  function mount(node?: Element) {
    release?.()
    if (node) release = connectShimmer(node as HTMLElement)
  }
  return html`<span
    ${ref(mount)}
    class=${classes.root + ' ' + (props.className ?? '')}
    data-shimmer-speed=${ifDefined(props.speed)}
    dir=${ifDefined(props.dir)}
    aria-label=${ifDefined(props.label)}
    aria-describedby=${ifDefined(props.descriptionId)}
    role=${ifDefined(props.role)}
    ><span data-shimmer-band><span data-shimmer-text>${children}</span></span></span
  >`
}
