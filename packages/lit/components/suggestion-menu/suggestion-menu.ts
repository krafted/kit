import { LightElement, define } from '../../lib/element'
import { connectSuggestions, type SuggestionOptions, type Suggestion } from '@kit/core/suggestion-menu'
export type { Suggestion, SuggestionOptions } from '@kit/core/suggestion-menu'
export class KitSuggestionMenu extends LightElement {
  static properties = {
    items: { attribute: false },
    emptyText: { attribute: 'empty-text' },
    onTokenClick: { attribute: false },
    onSelect: { attribute: false },
  }
  declare items: readonly Suggestion[]
  declare emptyText?: string
  declare onTokenClick?: SuggestionOptions['onTokenClick']
  declare onSelect?: SuggestionOptions['onSelect']
  protected connect() {
    return connectSuggestions(this, () => this)
  }
}
define('kit-suggestion-menu', KitSuggestionMenu)
declare global {
  interface HTMLElementTagNameMap {
    'kit-suggestion-menu': KitSuggestionMenu
  }
}
