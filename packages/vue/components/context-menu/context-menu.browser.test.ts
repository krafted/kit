import { contextMenuTests } from '../../../core/lib/context-menu-contract'
import { ContextMenu } from './context-menu'
import { createApp, h } from 'vue'
contextMenuTests((host, choose) => {
  const app = createApp(() =>
    h(ContextMenu.Root, {}, () => [
      h(ContextMenu.Trigger, {}, () => 'Project'),
      h(ContextMenu.Content, {}, () => h(ContextMenu.Item, { onClick: choose }, () => 'Copy')),
    ]),
  )
  app.mount(host)
  return () => app.unmount()
})
