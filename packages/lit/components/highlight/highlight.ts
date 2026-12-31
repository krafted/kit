export { filterAndSort, type Part } from '@kit/core/highlight'
import { highlightClass, resolveParts, type HighlightProps } from '@kit/core/highlight'
import { html } from 'lit'
import { LightElement, define } from '../../lib/element'
export class KitHighlight extends LightElement implements HighlightProps {
  static properties = { text: {}, query: {}, parts: { attribute: false } }
  declare text?: string
  declare query?: string
  declare parts?: HighlightProps['parts']
  protected render() {
    return html`${resolveParts(this).map((part) => (part.match ? html`<mark class=${highlightClass}>${part.text}</mark>` : part.text))}`
  }
}
define('kit-highlight', KitHighlight)
declare global {
  interface HTMLElementTagNameMap {
    'kit-highlight': KitHighlight
  }
}
