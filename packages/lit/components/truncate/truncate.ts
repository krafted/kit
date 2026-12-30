import { html } from 'lit'
import { LightElement, define } from '../../lib/element'
import { classes, connectTruncate } from '@kit/core/truncate'

export class KitTruncate extends LightElement {
  protected render() {
    return html`<span class=${classes.track}><span></span></span>`
  }
  protected firstUpdated() {
    this.classes(classes.root)
    this.project(this.lastElementChild!.firstElementChild!)
  }
  protected connect() {
    return connectTruncate(this)
  }
}
define('kit-truncate', KitTruncate)

declare global {
  interface HTMLElementTagNameMap {
    'kit-truncate': KitTruncate
  }
}
