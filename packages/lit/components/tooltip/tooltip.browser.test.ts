import { tooltipTests } from '../../../core/lib/tooltip-contract'
import { Tooltip } from './tooltip'
import { render, html, nothing } from 'lit'
tooltipTests((host) => {
  render(
    Tooltip.Root(
      html`<button aria-describedby="note">Save</button>`,
      Tooltip.Content({}, html`Save <strong>changes</strong>`),
    ),
    host,
  )
  return () => {
    render(nothing, host)
  }
})
