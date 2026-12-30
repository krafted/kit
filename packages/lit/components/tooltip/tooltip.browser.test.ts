import { tooltipTests } from '../../../core/lib/tooltip-contract'
import './tooltip'
import { html, render, nothing } from 'lit'
tooltipTests((host) => {
  render(
    html`<kit-tooltip
      ><button aria-describedby="note">Save</button
      ><kit-tooltip-content>Save <strong>changes</strong></kit-tooltip-content></kit-tooltip
    >`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
