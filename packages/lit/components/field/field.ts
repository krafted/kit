import { KitElement, define } from '../../lib/element'
import { fieldClass, type FieldOptions } from '@kit/core/field'
export class KitField extends KitElement {
  static properties = { size: {} }
  declare size: FieldOptions['size']
  protected updated() {
    this.classes(fieldClass(this))
  }
}
define('kit-field', KitField)

declare global {
  interface HTMLElementTagNameMap {
    'kit-field': KitField
  }
}
