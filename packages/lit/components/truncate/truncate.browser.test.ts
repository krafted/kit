import { truncateTests } from '../../../core/lib/truncate-contract'
import './truncate'
import { html, render, nothing } from 'lit'
truncateTests((host, text) => {
  render(html`<kit-truncate>${text}</kit-truncate>`, host)
  return () => {
    render(nothing, host)
  }
})
