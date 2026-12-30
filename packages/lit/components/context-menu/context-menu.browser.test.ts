import { contextMenuTests } from '../../../core/lib/context-menu-contract'
import { ContextMenu } from './context-menu'
import { render, nothing } from 'lit'
contextMenuTests((host, choose) => {
  render(
    ContextMenu.Root(
      ContextMenu.Trigger({}, 'Project'),
      ContextMenu.Content({}, ContextMenu.Item({ onClick: choose }, 'Copy')),
    ),
    host,
  )
  return () => {
    render(nothing, host)
  }
})
