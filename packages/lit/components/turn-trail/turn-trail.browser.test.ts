import { trailTests } from '../../../core/lib/trail-contract'
import './turn-trail'
import { html, render, nothing } from 'lit'
trailTests((host, values, select) => {
  render(
    html`<kit-turn-trail viewport-id="history" @turn-select=${(e: CustomEvent) => select(e.detail)}>
      ${values.map((value) => html`<kit-turn-segment value=${value} label=${value}>Preview ${value}</kit-turn-segment>`)}
    </kit-turn-trail>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
