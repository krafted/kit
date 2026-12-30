'use client'
import type { ComponentProps } from 'react'
import { classes, connectMenu } from '@kit/core/menu'

type Span = ComponentProps<'span'>
type Control = ComponentProps<'button'>
function Root({ className = '', ...props }: Span) {
  return <span {...props} className={classes.root + ' ' + className} ref={connectMenu} />
}
function Trigger({ className = '', ...props }: Control) {
  return (
    <button type="button" {...props} aria-haspopup="menu" className={classes.trigger + ' ' + className} />
  )
}
function Content({ side, className = '', ...props }: Span & { side?: 'top' | 'bottom' }) {
  return (
    <span
      {...props}
      className={classes.content + ' ' + className}
      data-side={side}
      role="menu"
      popover="auto"
      tabIndex={-1}
    />
  )
}
function Item({ className = '', ...props }: Control) {
  return (
    <button
      type="button"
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
export const Menu = { Root, Trigger, Content, Item, RadioItem, Separator }
