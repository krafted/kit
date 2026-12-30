import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classes, connectTruncate } from '@kit/core/truncate'

type Options = { className?: string; descriptionId?: string; tabIndex?: number; dir?: 'ltr' | 'rtl' | 'auto' }
export function Truncate(props: Options, ...children: unknown[]) {
  let release: (() => void) | undefined
  function mount(node?: Element) {
    release?.()
    if (node) release = connectTruncate(node as HTMLElement)
  }
  return html`<span
    ${ref(mount)}
    class=${classes.root + ' ' + (props.className ?? '')}
    aria-describedby=${ifDefined(props.descriptionId)}
    tabindex=${ifDefined(props.tabIndex)}
    dir=${ifDefined(props.dir)}
    ><span class=${classes.track}><span>${children}</span></span></span
  >`
}
