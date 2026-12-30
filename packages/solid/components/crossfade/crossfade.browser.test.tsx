import { Crossfade } from './crossfade'
import { crossfadeTests } from '../../../core/lib/crossfade-contract'
import { createSignal } from 'solid-js'
import { render } from 'solid-js/web'
crossfadeTests((host) => {
  const [text, set] = createSignal('Ready')
  const dispose = render(() => <Crossfade duration={600}>{text()}</Crossfade>, host)
  return { set, dispose }
})
