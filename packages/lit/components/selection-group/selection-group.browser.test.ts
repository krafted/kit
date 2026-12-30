import { selectionTests } from '../../../core/lib/selection-contract'
import { SelectionGroup as Group } from './selection-group'
import { render, html, nothing } from 'lit'
selectionTests((host, onClick) => {
  render(
    Group.Root(
      html`<p>Selected words</p>`,
      Group.Toolbar(
        {},
        Group.Action({ onClick }, 'Add'),
        Group.Action({ onClick, disabled: true }, 'Disabled'),
        Group.Action({ onClick }, 'Share'),
      ),
    ),
    host,
  )
  return () => {
    render(nothing, host)
  }
})
