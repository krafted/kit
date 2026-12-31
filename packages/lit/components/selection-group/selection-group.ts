import { KitElement, define } from '../../lib/element'
import { KitButton } from '../button/button'
import { classes, connectSelection, performAction, type Placement } from '@kit/core/selection-group'

export class KitSelectionGroup extends KitElement {
  protected firstUpdated() {
    this.style.display ||= 'block'
    this.setAttribute('data-selection-group', '')
  }
}
export class KitSelectionToolbar extends KitElement {
  static properties = { side: {}, align: {} }
  declare side: Placement['side']
  declare align: Placement['align']
  protected createRenderRoot() {
    return this
  }
  protected render() {
    return null
  }
  protected firstUpdated() {
    this.classes(classes.toolbar)
    this.attrs({
      'data-selection-toolbar': '',
      role: 'toolbar',
      popover: 'manual',
      'aria-keyshortcuts': 'Alt+F10',
    })
  }
  protected updated() {
    this.attrs({
      'data-side': this.side,
      'data-align': this.align,
      'aria-label': this.label ?? 'Selection actions',
      'aria-describedby': this.descriptionId,
    })
  }
  protected connect() {
    return connectSelection(this)
  }
}
export class KitSelectionAction extends KitButton {
  constructor() {
    super()
    this.variant = 'ghost'
    this.size = 'sm'
  }
  protected activate(e: MouseEvent) {
    performAction(e, (text) => this.emit('selection-action', text))
  }
}
define('kit-selection-group', KitSelectionGroup)
define('kit-selection-toolbar', KitSelectionToolbar)
define('kit-selection-action', KitSelectionAction)

declare global {
  interface HTMLElementTagNameMap {
    'kit-selection-group': KitSelectionGroup
    'kit-selection-toolbar': KitSelectionToolbar
    'kit-selection-action': KitSelectionAction
  }
}
