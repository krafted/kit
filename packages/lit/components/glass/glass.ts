import { glassClass, connectGlass } from '@kit/core/glass'
import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
export function Glass(p: { className?: string }, ...children: unknown[]) {
  let release: (() => void) | undefined
  function attach(el?: Element) {
    release?.()
    if (el) release = connectGlass(el as HTMLElement)
  }
  return html`<div class=${[glassClass, p.className].join(' ')} ${ref(attach)}>${children}</div>`
}
