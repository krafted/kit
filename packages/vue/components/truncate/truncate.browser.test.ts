import { truncateTests } from '../../../core/lib/truncate-contract'
import { Truncate } from './truncate'
import { h, createApp } from 'vue'
truncateTests((host, text, options) => {
  const app = createApp(() => h(Truncate, options ?? {}, () => text))
  app.mount(host)
  return () => app.unmount()
})
