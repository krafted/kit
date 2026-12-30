import { shimmerTests } from '../../../core/lib/shimmer-contract'
import './shimmer'
import { html, render, nothing } from 'lit'
import '../truncate/truncate'
shimmerTests((host, text, truncate) => {
  render(
    html`<kit-shimmer>${truncate ? html`<kit-truncate>${text}</kit-truncate>` : text}</kit-shimmer>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
