'use client'
import type { ComponentPropsWithoutRef } from 'react'
import { Button, type ButtonProps } from '../button/button'
import {
  classes,
  connectSelection,
  performAction,
  type ActionHandler,
  type Placement,
} from '@kit/core/selection-group'
type Box = ComponentPropsWithoutRef<'div'>
type ActionProps = Omit<Extract<ButtonProps, { href?: never }>, 'onClick' | 'asChild' | 'type'> & {
  onAction: ActionHandler
}
function Root(props: Box) {
  return <div {...props} data-selection-group="" />
}
function mount(node: HTMLDivElement | null) {
  if (node) return connectSelection(node)
}
function Toolbar({ side, align, className = '', ...props }: Box & Placement) {
  return (
    <div
      aria-label="Selection actions"
      {...props}
      data-selection-toolbar=""
      data-side={side}
      data-align={align}
      role="toolbar"
      popover="manual"
      aria-keyshortcuts="Alt+F10"
      className={classes.toolbar + ' ' + className}
      ref={mount}
    />
  )
}
function Action({ onAction, ...props }: ActionProps) {
  return (
    <Button variant="ghost" size="sm" {...props} type="button" onClick={(e) => performAction(e, onAction)} />
  )
}
export const SelectionGroup = { Root, Toolbar, Action }
