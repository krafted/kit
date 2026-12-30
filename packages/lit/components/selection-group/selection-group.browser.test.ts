import { selectionTests } from '../../../core/lib/selection-contract'
import { SelectionGroup as Group } from './selection-group'
import { render, html, nothing } from 'lit'
selectionTests((host, onAction) => {
  render(
    Group.Root(
      html`<p>Selected words</p>`,
      Group.Toolbar(
        {},
        Group.Action({ onAction }, 'Add'),
        Group.Action({ onAction, disabled: true }, 'Disabled'),
        Group.Action({ onAction }, 'Share'),
      ),
    ),
    host,
  )
  return () => {
    render(nothing, host)
  }
})
