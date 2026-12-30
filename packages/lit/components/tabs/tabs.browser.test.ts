import { tabsTests } from '../../../core/lib/tabs-contract'
import './tabs'
import { html, render, nothing } from 'lit'
tabsTests((host, onValueChange, onClick) => {
  render(
    html`<kit-tabs variant="underline" @value-change=${(e: CustomEvent) => onValueChange(e.detail)}>
      <kit-tabs-list label="Workspace">
        <kit-tabs-trigger value="files">Files</kit-tabs-trigger>
        <kit-tabs-trigger value="archive" disabled>Archive</kit-tabs-trigger>
        <kit-tabs-item>
          <kit-tabs-trigger value="notes">Notes and an extremely long title</kit-tabs-trigger>
          <kit-tabs-badge>17</kit-tabs-badge>
          <kit-tabs-close @click=${onClick}></kit-tabs-close>
          <kit-tabs-preview>Preview</kit-tabs-preview>
        </kit-tabs-item></kit-tabs-list
      >
      <kit-tabs-content value="files">Files</kit-tabs-content>
      <kit-tabs-content value="notes">Notes</kit-tabs-content>
    </kit-tabs>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
