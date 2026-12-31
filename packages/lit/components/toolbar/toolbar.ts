import { KitElement, define } from '../../lib/element'
import { classes, toolbarAttrs, toolbarClass, connectToolbar, type ToolbarOptions } from '@kit/core/toolbar'
export class KitToolbar extends KitElement {
  static properties = { orientation: {}, material: {}, size: {} }
  declare orientation?: ToolbarOptions['orientation']
  declare material?: ToolbarOptions['material']
  declare size?: ToolbarOptions['size']
  protected updated() {
    this.classes(toolbarClass(this.material))
    this.attrs({
      role: 'toolbar',
      ...toolbarAttrs(this),
    })
    if (this.label) this.ariaLabel = this.label
  }
  protected connect() {
    return connectToolbar(this)
  }
}
export class KitToolbarGroup extends KitElement {
  protected updated() {
    this.classes(classes.group)
    this.role = 'group'
    if (this.label) this.ariaLabel = this.label
  }
}
export class KitToolbarSeparator extends KitElement {
  protected firstUpdated() {
    this.classes(classes.separator)
    this.ariaHidden = 'true'
  }
}
define('kit-toolbar', KitToolbar)
define('kit-toolbar-group', KitToolbarGroup)
define('kit-toolbar-separator', KitToolbarSeparator)
declare global {
  interface HTMLElementTagNameMap {
    'kit-toolbar': KitToolbar
    'kit-toolbar-group': KitToolbarGroup
    'kit-toolbar-separator': KitToolbarSeparator
  }
}
