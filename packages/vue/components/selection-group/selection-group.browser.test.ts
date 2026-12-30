import { selectionTests } from '../../../core/lib/selection-contract'
import { SelectionGroup as Group } from './selection-group'
import { h, createApp } from 'vue'
selectionTests((host, onAction) => {
  const app = createApp(() =>
    h(Group.Root, {}, () => [
      h('p', 'Selected words'),
      h(Group.Toolbar, {}, () => [
        h(Group.Action, { onAction }, () => 'Add'),
        h(Group.Action, { onAction, disabled: true }, () => 'Disabled'),
        h(Group.Action, { onAction }, () => 'Share'),
      ]),
    ]),
  )
  app.mount(host)
  return () => app.unmount()
})
