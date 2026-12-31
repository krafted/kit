import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { ContextMenu } from '@kit/react/context-menu'
import { Copy, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
export function ContextPreview() {
  const [value, set] = useState('Right-click or long-press')
  return (
    <Example>
      <ContextMenu.Root>
        <ContextMenu.Trigger className="context-target" aria-label={'Projects · ' + value}>
          <span className="project-folder" aria-hidden>
            <span />
          </span>
          <strong>Projects</strong>
          <span role="status">{value}</span>
        </ContextMenu.Trigger>
        <ContextMenu.Content aria-label="Project actions">
          <ContextMenu.Item onClick={() => set('Rename selected')}>
            <ContextMenu.Icon>
              <Pencil />
            </ContextMenu.Icon>
            Rename
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => set('Duplicate selected')}>
            <ContextMenu.Icon>
              <Copy />
            </ContextMenu.Icon>
            Duplicate
          </ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item intent="destructive" onClick={() => set('Delete selected')}>
            <ContextMenu.Icon>
              <Trash2 />
            </ContextMenu.Icon>
            Delete
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </Example>
  )
}
export function ContextGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Wrap the target in <code>ContextMenu.Trigger</code> and place <code>ContextMenu.Content</code> next to
        it inside the root. Right-click or press and hold for half a second. Lift to keep the menu open, or
        drag to a command. Releasing over an enabled item activates it.
      </p>
      <ApiReference component="context-menu" />
      <p>
        Context menu reuses Menu’s Item, RadioItem, Icon and Separator. Use <code>onClick</code> for actions,{' '}
        <code>disabled</code> for unavailable items and <code>intent="destructive"</code> for destructive
        actions. The surface opens at the pointer and stays inside the viewport.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Give the target an accessible name. Focus it and press Shift+F10 or the context menu key. Use arrows
        to move, Enter to select and Escape to return focus.
      </p>
    </>
  )
}
