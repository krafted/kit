import { commandTests } from '../../../core/lib/command-contract'
import { Command } from './command'
import { createApp, h } from 'vue'
commandTests((host, options) => {
  const app = createApp(() => h(Command, { ...options }))
  app.mount(host)
  return () => app.unmount()
})
