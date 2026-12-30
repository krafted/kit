import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classes, connectCrossfade, type CrossfadeOptions } from '@kit/core/crossfade'

type Options = CrossfadeOptions & {
  className?: string
  dir?: 'rtl' | 'ltr' | 'auto'
  descriptionId?: string
  label?: string
  role?: string
}
export function Crossfade(props: Options, ...children: unknown[]) {
  let release: (() => void) | undefined
  function mount(node?: Element) {
    release?.()
    if (!node) return
    // Lit commits the child text after assigning the element ref.
    let active = true
    release = () => {
      active = false
    }
    queueMicrotask(() => {
      if (active) release = connectCrossfade(node as HTMLElement)
    })
  }
  return html`<span
    ${ref(mount)}
    class=${classes.root + ' ' + (props.className ?? '')}
    data-crossfade-duration=${ifDefined(props.duration)}
    dir=${ifDefined(props.dir)}
    aria-label=${ifDefined(props.label)}
    aria-describedby=${ifDefined(props.descriptionId)}
    role=${ifDefined(props.role)}
    ><span data-crossfade-current>${children}</span></span
  >`
}
