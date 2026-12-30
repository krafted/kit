import { composerTests } from '../../../core/lib/contract'
import { createRoot } from 'react-dom/client'
import { Composer } from './composer'
composerTests((el, props) => {
  const root = createRoot(el)
  root.render(<Composer {...props} input={{ 'aria-label': 'Prompt' }} />)
  return () => root.unmount()
})
