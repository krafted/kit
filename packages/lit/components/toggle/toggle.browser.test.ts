import { toggleTests } from '../../../core/lib/toggle-contract'
import './toggle'
import { html, render, nothing } from 'lit'
toggleTests((host) => {
  render(html`<kit-toggle label="Alerts" name="alerts"></kit-toggle>`, host)
  return () => {
    render(nothing, host)
  }
})
