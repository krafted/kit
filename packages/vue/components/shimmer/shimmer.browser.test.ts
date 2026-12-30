import { Shimmer } from './shimmer'
import { shimmerTests } from '../../../core/lib/shimmer-contract'
import { Truncate } from '../truncate/truncate'
import { h, createApp } from 'vue'
shimmerTests((host, text, truncate) => {
  const app = createApp(() => h(Shimmer, {}, () => (truncate ? h(Truncate, {}, () => text) : text)))
  app.mount(host)
  return () => app.unmount()
})
