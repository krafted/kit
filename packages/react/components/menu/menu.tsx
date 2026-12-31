'use client'
import type { ComponentProps } from 'react'
import { Button, type ButtonProps } from '../button/button'
import { classes, connectMenu } from '@kit/core/menu'

type Span = ComponentProps<'span'>
type Intent = { intent?: 'default' | 'destructive' }
type Control = Intent & ComponentProps<'button'>
function Root({ className = '', ...props }: Span) {
  return <span {...props} className={classes.root + ' ' + className} ref={connectMenu} />
}
function Trigger(props: Extract<ButtonProps, { href?: never }>) {
  return <Button {...props} type="button" aria-haspopup="menu" />
}
function Icon(props: Span) {
  return <span {...props} data-menu-icon="" aria-hidden="true" />
}
function Content({
  side,
  children,
  className = '',
  ...props
}: Span & { side?: 'center' | 'top' | 'bottom' }) {
  return (
    <span
      {...props}
      className={classes.content + ' ' + className}
      data-side={side}
      data-kit-menu=""
      role="menu"
      popover="auto"
      tabIndex={-1}
    >
      <span data-menu-list="">{children}</span>
    </span>
  )
}
function Item({ intent, className = '', ...props }: Control) {
  return (
    <button
      type="button"
      data-intent={intent}
      role="menuitem"
      {...props}
      className={classes.item + ' ' + className}
      tabIndex={-1}
    />
  )
}
function RadioItem({ checked, ...props }: Control & { checked: boolean }) {
  return <Item {...props} role="menuitemradio" aria-checked={checked} />
}
function Separator() {
  return <span role="separator" className={classes.separator} />
}
export const Menu = { Root, Trigger, Content, Icon, Item, RadioItem, Separator }
