import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classes, connectTabs, type TabsOptions, type ListOptions } from '@kit/core/tabs'
import { Truncate } from '../truncate/truncate'
type Options = { label?: string; className?: string; descriptionId?: string }
function Root(p: TabsOptions & Options, ...children: unknown[]) {
  let release: (() => void) | undefined
  function mount(node?: Element) {
    release?.()
    if (node) release = connectTabs(node as HTMLElement, (v) => p.onValueChange?.(v))
  }
  return html`<div
    data-tabs
    ${ref(mount)}
    data-value=${ifDefined(p.value)}
    data-default=${ifDefined(p.defaultValue)}
    data-tabs-variant=${ifDefined(p.variant)}
    data-orientation=${ifDefined(p.orientation)}
    data-scroll-mode=${ifDefined(p.scrollMode)}
    class=${classes.root + ' ' + (p.className ?? '')}
  >
    ${children}
  </div>`
}
function List(p: ListOptions & Options, ...children: unknown[]) {
  return html`<div data-tabs-strip>
    <button
      type="button"
      data-tabs-scroll="previous"
      aria-label=${p.previousLabel ?? 'Scroll to previous tabs'}
    ></button>
    <div data-tabs-list class=${[classes.list, p.className].join(' ')}>
      <div
        role="tablist"
        aria-label=${ifDefined(p.label)}
        aria-describedby=${ifDefined(p.descriptionId)}
      ></div>
      ${children}
    </div>
    <button type="button" data-tabs-scroll="next" aria-label=${p.nextLabel ?? 'Scroll to next tabs'}></button>
  </div>`
}
function Bar(...children: unknown[]) {
  return html`<div data-tabs-bar>${children}</div>`
}
function Item(...children: unknown[]) {
  return html`<div role="presentation" data-tabs-item>${children}</div>`
}
function Trigger(p: Options & { value: string; disabled?: boolean }, ...children: unknown[]) {
  return html`<button
    type="button"
    role="tab"
    aria-label=${ifDefined(p.label)}
    aria-describedby=${ifDefined(p.descriptionId)}
    ?disabled=${p.disabled}
    data-value=${p.value}
    class=${[classes.trigger, p.className].join(' ')}
  >
    ${Truncate({}, ...children)}
  </button>`
}
function Close(p: Options & { onClick: (e: MouseEvent) => void }, ...children: unknown[]) {
  return html`<button
    type="button"
    tabindex="-1"
    data-tabs-close
    aria-label=${p.label ?? 'Close tab'}
    @click=${p.onClick}
  >
    ${children}
  </button>`
}
function Preview(...children: unknown[]) {
  return html`<div data-tabs-preview popover="manual" role="tooltip" class=${classes.preview}>
    ${children}
  </div>`
}
function Content(p: Options & { value: string }, ...children: unknown[]) {
  return html`<div hidden tabindex="0" role="tabpanel" data-value=${p.value} class=${ifDefined(p.className)}>
    ${children}
  </div>`
}
function Badge(...children: unknown[]) {
  return html`<span data-tabs-badge>${children}</span>`
}
export const Tabs = { Root, Bar, List, Item, Trigger, Badge, Close, Preview, Content }
