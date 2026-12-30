import { segmentTests } from '../../../core/lib/segmented-control-contract'
import './segmented-control'
import { html, render, nothing } from 'lit'
segmentTests((host, change) => {
  render(
    html`<kit-segmented-control
      label="View"
      default-value="a"
      @value-change=${(e: CustomEvent) => change(e.detail)}
    >
      <kit-segment value="a">List</kit-segment>
      <kit-segment value="b" disabled>Table</kit-segment>
      <kit-segment value="c">Board</kit-segment>
    </kit-segmented-control>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
