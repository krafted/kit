import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { Button, type ButtonProps } from '../button/button'
import {
  classes,
  connectSelection,
  performAction,
  type ActionHandler,
  type Placement,
} from '@kit/core/selection-group'
type Box = JSX.HTMLAttributes<HTMLDivElement>
type ActionProps = Omit<Extract<ButtonProps, { href?: never }>, 'onClick' | 'type'> & {
  onAction: ActionHandler
}
function Root(props: Box) {
  return <div {...props} data-selection-group="" />
}
function Toolbar(props: Box & Placement) {
  const [p, rest] = splitProps(props, ['side', 'align', 'class'])
  let toolbar!: HTMLDivElement
  onMount(() => onCleanup(connectSelection(toolbar)))
  return (
    <div
      aria-label="Selection actions"
      {...rest}
      data-selection-toolbar=""
      data-side={p.side}
      data-align={p.align}
      role="toolbar"
      popover="manual"
      aria-keyshortcuts="Alt+F10"
      class={classes.toolbar + ' ' + (p.class ?? '')}
      ref={(el) => {
        toolbar = el
      }}
    />
  )
}
function Action(props: ActionProps) {
  const [p, rest] = splitProps(props, ['onAction'])
  return (
    <Button variant="ghost" size="sm" {...rest} type="button" onClick={(e) => performAction(e, p.onAction)} />
  )
}
export const SelectionGroup = { Root, Toolbar, Action }
