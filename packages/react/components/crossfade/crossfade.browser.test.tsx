import { Crossfade } from './crossfade'
import { crossfadeTests } from '../../../core/lib/crossfade-contract'
import { createRoot } from 'react-dom/client'
crossfadeTests((host) => {
  const root = createRoot(host)
  const set = (text: string) => root.render(<Crossfade duration={600}>{text}</Crossfade>)
  set('Ready')
  return { set, dispose: () => root.unmount() }
})
