import { truncateTests } from '../../../core/lib/truncate-contract'
import { Truncate } from './truncate'
import { createRoot } from 'remix/component'
truncateTests((host, text) => {
  const root = createRoot(host)
  root.render(<Truncate>{text}</Truncate>)
  return () => root.dispose()
})
