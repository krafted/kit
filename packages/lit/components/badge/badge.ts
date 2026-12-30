import { KitElement, define } from '../../lib/element'
import { badgeVariants, type BadgeOptions } from '@kit/core/badge'
export class KitBadge extends KitElement {
  static properties = { variant: {} }
  declare variant: BadgeOptions['variant']
  protected updated() {
    this.classes(badgeVariants(this))
    if (this.label) this.ariaLabel = this.label
  }
}
define('kit-badge', KitBadge)

declare global {
  interface HTMLElementTagNameMap {
    'kit-badge': KitBadge
  }
}
