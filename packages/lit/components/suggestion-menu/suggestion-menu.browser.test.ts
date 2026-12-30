import { items, suggestionTests } from '../../../core/lib/suggestion-contract'
import './suggestion-menu'
import '../composer/composer'
import { html, render, nothing } from 'lit'
suggestionTests((host) => {
  render(
    html`<kit-composer
      ><kit-composer-addon><kit-suggestion-menu .items=${items}></kit-suggestion-menu></kit-composer-addon
      ><kit-composer-box><kit-composer-input></kit-composer-input></kit-composer-box
    ></kit-composer>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
