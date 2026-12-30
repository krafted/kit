import { selectionTests } from '../../../core/lib/selection-contract'
import { SelectionGroup as Group } from './selection-group'
import { h, createApp } from 'vue'
selectionTests((host, onClick) => {
  const app = createApp(() =>
    h(Group.Root, {}, () => [
      h('p', 'Selected words'),
      h(Group.Toolbar, {}, () => [
        h(Group.Action, { onClick }, () => 'Add'),
        h(Group.Action, { onClick, disabled: true }, () => 'Disabled'),
        h(Group.Action, { onClick }, () => 'Share'),
      ]),
    ]),
  )
  app.mount(host)
  return () => app.unmount()
})
