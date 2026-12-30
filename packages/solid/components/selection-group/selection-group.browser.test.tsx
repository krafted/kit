import { selectionTests } from '../../../core/lib/selection-contract'
import { SelectionGroup as Group } from './selection-group'
import { render } from 'solid-js/web'
selectionTests((host, action) =>
  render(
    () => (
      <Group.Root>
        <p>Selected words</p>
        <Group.Toolbar>
          <Group.Action onAction={action}>Add</Group.Action>
          <Group.Action onAction={action} disabled>
            Disabled
          </Group.Action>
          <Group.Action onAction={action}>Share</Group.Action>
        </Group.Toolbar>
      </Group.Root>
    ),
    host,
  ),
)
