import { Crossfade } from './crossfade'
import { crossfadeTests } from '../../../core/lib/crossfade-contract'
import { render, nothing } from 'lit'
crossfadeTests((host) => {
  const set = (text: string) => render(Crossfade({ duration: 600 }, text), host)
  set('Ready')
  return { set, dispose: () => render(nothing, host) }
})
