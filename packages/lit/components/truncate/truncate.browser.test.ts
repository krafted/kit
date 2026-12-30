import { truncateTests } from '../../../core/lib/truncate-contract'
import './truncate'
import { html, render, nothing } from 'lit'
truncateTests((host, text, options) => {
  render(
    html`<kit-truncate .variant=${options?.variant} .position=${options?.position}>${text}</kit-truncate>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
