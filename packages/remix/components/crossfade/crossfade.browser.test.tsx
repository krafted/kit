import { Crossfade } from './crossfade'
import { crossfadeTests } from '../../../core/lib/crossfade-contract'
import { createRoot } from 'remix/component'
crossfadeTests((host) => {
  const root = createRoot(host)
  const set = (text: string) => root.render(<Crossfade duration={600}>{text}</Crossfade>)
  set('Ready')
  return { set, dispose: () => root.dispose() }
})
