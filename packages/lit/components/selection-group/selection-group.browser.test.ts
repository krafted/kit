import { selectionTests } from '../../../core/lib/selection-contract'
import './selection-group'
import { html, render, nothing } from 'lit'
selectionTests((host, onClick) => {
  render(
    html`<kit-selection-group @selection-action=${(e: CustomEvent) => onClick(e.detail)}>
      <p>Selected words</p>
      <kit-selection-toolbar>
        <kit-selection-action>Add</kit-selection-action>
        <kit-selection-action disabled>Disabled</kit-selection-action>
        <kit-selection-action>Share</kit-selection-action>
      </kit-selection-toolbar></kit-selection-group
    >`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
