import { crossfadeTests } from '../../../core/lib/crossfade-contract'
import './crossfade'
import { html, render, nothing } from 'lit'
crossfadeTests((host) => {
  const set = (text: string) => render(html`<kit-crossfade duration="600">${text}</kit-crossfade>`, host)
  set('Ready')
  return { set, dispose: () => render(nothing, host) }
})
