import { contextMenuTests } from '../../../core/lib/context-menu-contract'
import { ContextMenu } from './context-menu'
import { render } from 'solid-js/web'
contextMenuTests((host, choose) =>
  render(
    () => (
      <ContextMenu.Root>
        <ContextMenu.Trigger>Project</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item onClick={choose}>Copy</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    ),
    host,
  ),
)
