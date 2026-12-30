import { truncateTests } from '../../../core/lib/truncate-contract'
import { Truncate } from './truncate'
import { createRoot } from 'react-dom/client'
truncateTests((host, text, options) => {
  const root = createRoot(host)
  root.render(<Truncate {...options}>{text}</Truncate>)
  return () => root.unmount()
})
