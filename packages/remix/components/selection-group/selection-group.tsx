import { type Handle, type Props, ref } from 'remix/component'
import {
  classes,
  connectSelection,
  performAction,
  type ActionHandler,
  type Placement,
} from '@kit/core/selection-group'
import { Button, type ButtonProps } from '../button/button'
function Root(h: Handle<Props<'div'>>) {
  return () => <div {...h.props} data-selection-group="" />
}
function Toolbar(h: Handle<Props<'div'> & Placement>) {
  return () => {
    const { side, align, ...p } = h.props
    return (
      <div
        aria-label="Selection actions"
        {...p}
        data-selection-toolbar=""
        data-side={side}
        data-align={align}
        role="toolbar"
        popover="manual"
        aria-keyshortcuts="Alt+F10"
        class={[classes.toolbar, p.class].join(' ')}
        mix={[
          p.mix,
          ref((node, signal) => signal.addEventListener('abort', connectSelection(node as HTMLElement))),
        ]}
      />
    )
  }
}
type ActionProps = Omit<Extract<ButtonProps, { href?: never }>, 'onClick'> & { onClick: ActionHandler }
function Action(h: Handle<ActionProps>) {
  return () => (
    <Button
      variant="ghost"
      size="sm"
      {...h.props}
      type="button"
      onClick={(e) => performAction(e, h.props.onClick)}
    />
  )
}
export const SelectionGroup = { Root, Toolbar, Action }
