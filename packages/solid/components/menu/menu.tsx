import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, connectMenu } from '@kit/core/menu'
type Span = JSX.HTMLAttributes<HTMLSpanElement>
type Control = JSX.ButtonHTMLAttributes<HTMLButtonElement>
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
function Trigger(props: Control) {
  return (
    <button
      type="button"
      {...props}
      aria-haspopup="menu"
      class={classes.trigger + ' ' + (props.class ?? '')}
    />
  )
}
function Content(props: Span & { side?: 'top' | 'bottom' }) {
  const [local, rest] = splitProps(props, ['side'])
  return (
    <span
      {...rest}
      data-side={local.side}
      class={classes.content + ' ' + (props.class ?? '')}
      role="menu"
      popover="auto"
      tabindex={-1}
    />
  )
}
function Item(props: Control) {
  return (
    <button
      type="button"
      role="menuitem"
      {...props}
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
export const Menu = { Root, Trigger, Content, Item, RadioItem, Separator }
