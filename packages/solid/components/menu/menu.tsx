import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { Button, type ButtonProps } from '../button/button'
import { classes, connectMenu } from '@kit/core/menu'
type Span = JSX.HTMLAttributes<HTMLSpanElement>
type Intent = { intent?: 'default' | 'destructive' }
type Control = Intent & JSX.ButtonHTMLAttributes<HTMLButtonElement>
function Root(props: Span) {
  let root!: HTMLSpanElement
  onMount(() => onCleanup(connectMenu(root)))
  return (
    <span
      {...props}
      class={classes.root + ' ' + (props.class ?? '')}
      ref={(el) => {
        root = el
      }}
    />
  )
}
function Trigger(props: Extract<ButtonProps, { href?: never }>) {
  return <Button {...props} type="button" aria-haspopup="menu" />
}
function Icon(props: Span) {
  return <span {...props} data-menu-icon="" aria-hidden="true" />
}
function Content(props: Span & { side?: 'center' | 'top' | 'bottom' }) {
  const [local, rest] = splitProps(props, ['side', 'children'])
  return (
    <span
      {...rest}
      data-side={local.side}
      class={classes.content + ' ' + (props.class ?? '')}
      data-kit-menu=""
      role="menu"
      popover="auto"
      tabindex={-1}
    >
      <span data-menu-list="">{local.children}</span>
    </span>
  )
}
function Item(props: Control) {
  const [local, rest] = splitProps(props, ['intent'])
  return (
    <button
      type="button"
      role="menuitem"
      {...rest}
      data-intent={local.intent}
      class={classes.item + ' ' + (props.class ?? '')}
      tabindex={-1}
    />
  )
}
function RadioItem(props: Control & { checked: boolean }) {
  const [local, rest] = splitProps(props, ['checked'])
  return <Item {...rest} role="menuitemradio" aria-checked={local.checked} />
}
function Separator() {
  return <span role="separator" class={classes.separator} />
}
export const Menu = { Root, Trigger, Content, Icon, Item, RadioItem, Separator }
