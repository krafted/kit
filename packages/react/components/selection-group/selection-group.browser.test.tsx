import { selectionTests } from '../../../core/lib/selection-contract'
import { SelectionGroup as Group } from './selection-group'
import { createRoot } from 'react-dom/client'
selectionTests((host, action) => {
  const root = createRoot(host)
  root.render(
    <Group.Root>
      <p>Selected words</p>
      <Group.Toolbar>
        <Group.Action onClick={action}>Add</Group.Action>
        <Group.Action onClick={action} disabled>
          Disabled
        </Group.Action>
        <Group.Action onClick={action}>Share</Group.Action>
      </Group.Toolbar>
    </Group.Root>,
  )
  return () => root.unmount()
})
