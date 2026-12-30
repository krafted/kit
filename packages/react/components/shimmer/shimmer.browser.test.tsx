import { Shimmer } from './shimmer'
import { shimmerTests } from '../../../core/lib/shimmer-contract'
import { Truncate } from '../truncate/truncate'
import { createRoot } from 'react-dom/client'
shimmerTests((host, text, truncate) => {
  const root = createRoot(host)
  root.render(<Shimmer>{truncate ? <Truncate>{text}</Truncate> : text}</Shimmer>)
  return () => root.unmount()
})
