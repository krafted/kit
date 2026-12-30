import { html } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { Button, type ButtonProps } from '../button/button'
import {
  classes,
  connectSelection,
  performAction,
  type ActionHandler,
  type Placement,
} from '@kit/core/selection-group'
type Options = Placement & { label?: string; descriptionId?: string; className?: string }
function Root(...children: unknown[]) {
  return html`<div data-selection-group>${children}</div>`
}
function Toolbar(
  { side, align, label = 'Selection actions', descriptionId, className = '' }: Options,
  ...children: unknown[]
) {
  let release: (() => void) | undefined
  function mount(node?: Element) {
    release?.()
    if (node) release = connectSelection(node as HTMLElement)
  }
  return html`<div
    ${ref(mount)}
    data-selection-toolbar
    data-side=${ifDefined(side)}
    data-align=${ifDefined(align)}
    role="toolbar"
    popover="manual"
    aria-label=${label}
    aria-describedby=${ifDefined(descriptionId)}
    aria-keyshortcuts="Alt+F10"
    class=${classes.toolbar + ' ' + className}
  >
    ${children}
  </div>`
}
type ActionProps = Omit<ButtonProps, 'href' | 'onClick' | 'type'> & { onAction: ActionHandler }
function Action({ onAction, ...props }: ActionProps, ...children: unknown[]) {
  return Button(
    { variant: 'ghost', size: 'sm', ...props, type: 'button', onClick: (e) => performAction(e, onAction) },
    children,
  )
}
export const SelectionGroup = { Root, Toolbar, Action }
