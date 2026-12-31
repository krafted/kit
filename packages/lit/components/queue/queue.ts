import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { LightElement, define } from '../../lib/element'
import { classes, connectQueue, thumbnail } from '@kit/core/queue'

export class KitQueue extends LightElement {
  protected render() {
    return html`<span data-queue-status role="status"></span>`
  }
  protected firstUpdated() {
    this.classes(classes.root)
    this.project(this)
    this.attrs({ role: 'list', 'data-queue': '' })
  }
  protected updated() {
    this.setAttribute('aria-label', this.label ?? 'Queued messages')
  }
  protected connect() {
    return connectQueue(this, (from, to) => this.emit('reorder', { from, to }))
  }
}
export class KitQueueItem extends LightElement {
  protected render() {
    return html`<button
      type="button"
      data-queue-handle
      aria-label=${this.label ?? 'Move message'}
      aria-pressed="false"
      aria-keyshortcuts="ArrowUp ArrowDown"
    ></button>`
  }
  protected firstUpdated() {
    this.classes(classes.item)
    this.project(this)
    this.attrs({ role: 'listitem', 'data-queue-item': '' })
  }
}
export class KitQueueAttachment extends LightElement {
  static properties = { name: {}, src: {} }
  declare name: string
  declare src?: string
  protected firstUpdated() {
    this.transparent()
  }
  protected render() {
    const image = thumbnail(this)
    return html`<img
      alt=${image.alt}
      .draggable=${image.draggable}
      src=${ifDefined(this.src)}
      class=${image.class}
      data-queue-thumbnail
      data-queue-file=${ifDefined(image['data-queue-file'])}
    />`
  }
}
define('kit-queue', KitQueue)
define('kit-queue-item', KitQueueItem)
define('kit-queue-attachment', KitQueueAttachment)
declare global {
  interface HTMLElementTagNameMap {
    'kit-queue': KitQueue
    'kit-queue-item': KitQueueItem
    'kit-queue-attachment': KitQueueAttachment
  }
}
