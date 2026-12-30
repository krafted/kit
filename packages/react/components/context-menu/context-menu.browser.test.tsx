import { contextMenuTests } from '../../../core/lib/context-menu-contract'
import { ContextMenu } from './context-menu'
import { createRoot } from 'react-dom/client'
contextMenuTests((host, choose) => {
  const root = createRoot(host)
  root.render(
    <ContextMenu.Root>
      <ContextMenu.Trigger>Project</ContextMenu.Trigger>
      <ContextMenu.Content>
        <ContextMenu.Item onClick={choose}>Copy</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>,
  )
  return () => root.unmount()
})
