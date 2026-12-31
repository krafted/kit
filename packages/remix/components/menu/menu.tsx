import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectMenu } from '@kit/core/menu'
import { Button, type ButtonProps } from '../button/button'
type Span = Props<'span'>
type Control = Props<'button'> & { intent?: 'default' | 'destructive'; onClick?: (e: MouseEvent) => void }
function Root(h: Handle<Span>) {
  return () => (
    <span
      {...h.props}
      class={[classes.root, h.props.class].join(' ')}
      mix={[
        h.props.mix,
        ref((node, signal) => signal.addEventListener('abort', connectMenu(node as HTMLElement))),
      ]}
    />
  )
}
function Trigger(h: Handle<Extract<ButtonProps, { href?: never }>>) {
  return () => <Button {...h.props} type="button" aria-haspopup="menu" />
}
function Content(h: Handle<Span & { side?: 'center' | 'top' | 'bottom' }>) {
  return () => {
    const { side, children, ...props } = h.props
    return (
      <span
        {...props}
        data-kit-menu=""
        data-side={side}
        popover="auto"
        role="menu"
        tabIndex={-1}
        class={[classes.content, props.class].join(' ')}
      >
        <span data-menu-list="">{children}</span>
      </span>
    )
  }
}
function Item(h: Handle<Control>) {
  return () => {
    const { intent, onClick, ...p } = h.props
    return (
      <button
        role="menuitem"
        {...p}
        type="button"
        data-intent={intent}
        class={[classes.item, p.class].join(' ')}
        tabIndex={-1}
        mix={[p.mix, on('click', (e) => onClick?.(e))]}
      />
    )
  }
}
function RadioItem(h: Handle<Control & { checked: boolean }>) {
  return () => {
    const { checked, ...p } = h.props
    return <Item {...p} role="menuitemradio" aria-checked={checked} />
  }
}
function Icon(h: Handle<Span>) {
  return () => <span {...h.props} aria-hidden="true" data-menu-icon="" />
}
function Separator() {
  return () => <span role="separator" class={classes.separator} />
}
export const Menu = { Root, Trigger, Content, Item, RadioItem, Icon, Separator }
import { on } from 'remix/component'
