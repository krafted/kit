import { html } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { KitElement, LightElement, define } from '../../lib/element'
import { classes, connectTabs, type TabsOptions } from '@kit/core/tabs'
import '../truncate/truncate'
export class KitTabs extends KitElement {
  static properties = {
    value: {},
    defaultValue: { attribute: 'default-value' },
    reorderable: { type: Boolean },
    order: { attribute: false },
    defaultOrder: { attribute: false },
    orientation: {},
    variant: {},
    scrollMode: { attribute: 'scroll-mode' },
  }
  declare value?: string
  declare defaultValue?: string
  declare order?: readonly string[]
  declare defaultOrder?: readonly string[]
  declare reorderable?: boolean
  declare orientation: TabsOptions['orientation']
  declare variant: TabsOptions['variant']
  declare scrollMode: TabsOptions['scrollMode']
  protected firstUpdated() {
    this.classes(classes.root)
    this.setAttribute('data-tabs', '')
  }
  protected updated() {
    this.attrs({
      'data-default': this.defaultValue,
      'data-value': this.value,
      'data-orientation': this.orientation,
      'data-tabs-variant': this.variant,
      'data-scroll-mode': this.scrollMode,
      'data-reorderable': this.reorderable ? 'true' : undefined,
      'data-order': JSON.stringify(this.order),
      'data-default-order': JSON.stringify(this.defaultOrder),
    })
  }
  protected connect() {
    return connectTabs(
      this,
      (v) => this.emit('value-change', v),
      (ids) => this.emit('order-change', ids),
    )
  }
}
export class KitTabsList extends LightElement {
  static properties = {
    previousLabel: { attribute: 'previous-label' },
    nextLabel: { attribute: 'next-label' },
  }
  declare previousLabel?: string
  declare nextLabel?: string
  protected firstUpdated() {
    this.setAttribute('data-tabs-strip', '')
    this.project(this.querySelector(':scope > [data-tabs-list]')!)
  }
  protected render() {
    return html`<button
        type="button"
        data-tabs-scroll="previous"
        aria-label=${this.previousLabel ?? 'Scroll to previous tabs'}
      ></button>
      <div data-tabs-list class=${classes.list}>
        <div
          role="tablist"
          aria-label=${ifDefined(this.label)}
          aria-describedby=${ifDefined(this.descriptionId)}
        ></div>
      </div>
      <button
        type="button"
        data-tabs-scroll="next"
        aria-label=${this.nextLabel ?? 'Scroll to next tabs'}
      ></button>`
  }
}
export class KitTabsBar extends KitElement {
  protected firstUpdated() {
    this.setAttribute('data-tabs-bar', '')
  }
}
export class KitTabsItem extends KitElement {
  protected firstUpdated() {
    this.attrs({ 'data-tabs-item': '', role: 'presentation' })
  }
}
export class KitTabsTrigger extends LightElement {
  static properties = { value: {}, disabled: { type: Boolean } }
  declare value: string
  declare disabled?: boolean
  protected firstUpdated() {
    if (this.parentElement?.localName === 'kit-tabs-item') this.transparent()
    else this.attrs({ 'data-tabs-item': '', role: 'presentation' })
    this.project(this.lastElementChild!.firstElementChild!)
  }
  protected render() {
    return html`<button
      type="button"
      role="tab"
      aria-label=${ifDefined(this.label)}
      aria-describedby=${ifDefined(this.descriptionId)}
      ?disabled=${this.disabled}
      data-value=${this.value}
      class=${classes.trigger}
    >
      <kit-truncate></kit-truncate>
    </button>`
  }
}
export class KitTabsClose extends LightElement {
  protected firstUpdated() {
    this.transparent()
    this.project(this.lastElementChild!)
  }
  protected render() {
    return html`<button
      type="button"
      tabindex="-1"
      data-tabs-close
      aria-label=${this.label ?? 'Close tab'}
    ></button>`
  }
}
export class KitTabsPreview extends LightElement {
  protected render() {
    return html`<div data-preview-label></div>`
  }
  protected firstUpdated() {
    this.project(this.lastElementChild!)
    this.classes(classes.preview)
    this.attrs({ 'data-tabs-preview': '', popover: 'manual', role: 'tooltip' })
  }
}
export class KitTabsContent extends KitElement {
  static properties = { value: {} }
  declare value: string
  protected firstUpdated() {
    this.attrs({ hidden: '', tabindex: 0, role: 'tabpanel' })
  }
  protected updated() {
    this.dataset.value = this.value
  }
}
export class KitTabsBadge extends KitElement {
  protected firstUpdated() {
    this.setAttribute('data-tabs-badge', '')
  }
}
define('kit-tabs', KitTabs)
define('kit-tabs-list', KitTabsList)
define('kit-tabs-bar', KitTabsBar)
define('kit-tabs-item', KitTabsItem)
define('kit-tabs-trigger', KitTabsTrigger)
define('kit-tabs-close', KitTabsClose)
define('kit-tabs-preview', KitTabsPreview)
define('kit-tabs-content', KitTabsContent)
define('kit-tabs-badge', KitTabsBadge)

declare global {
  interface HTMLElementTagNameMap {
    'kit-tabs': KitTabs
    'kit-tabs-list': KitTabsList
    'kit-tabs-bar': KitTabsBar
    'kit-tabs-item': KitTabsItem
    'kit-tabs-trigger': KitTabsTrigger
    'kit-tabs-close': KitTabsClose
    'kit-tabs-preview': KitTabsPreview
    'kit-tabs-content': KitTabsContent
    'kit-tabs-badge': KitTabsBadge
  }
}
