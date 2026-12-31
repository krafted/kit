import { toggleTests } from '../../../core/lib/toggle-contract'
import { Toggle } from './toggle'
import { createApp, h } from 'vue'
toggleTests((host) => {
  const app = createApp(() => h(Toggle, { 'aria-label': 'Alerts', name: 'alerts' }))
  app.mount(host)
  return () => app.unmount()
})
