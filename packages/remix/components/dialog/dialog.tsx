import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectDialog, type DialogOptions, dialogAttrs } from '@kit/core/dialog'
function Root(h: Handle<Props<'div'> & DialogOptions>) {
  return () => {
    const {
      size,
      presentation,
      material,
      scaleSheet,
      scaleBackground,
      closeOnOutsideClick,
      children,
      ...rest
    } = h.props
    return (
      <div
        {...rest}
        {...dialogAttrs({ size, presentation, material, scaleSheet, scaleBackground, closeOnOutsideClick })}
        class={[classes.root, rest.class].join(' ')}
        mix={[
          rest.mix,
          ref((node, signal) => signal.addEventListener('abort', connectDialog(node as HTMLElement))),
        ]}
      >
        {children}
      </div>
    )
  }
}
function Trigger(h: Handle<Props<'button'>>) {
  return () => {
    const { children, ...rest } = h.props
    return (
      <button {...rest} type="button" aria-haspopup="dialog" data-dialog-trigger="">
        {children}
      </button>
    )
  }
}
function Content(h: Handle<Props<'dialog'>>) {
  return () => {
    const { children, ...rest } = h.props
    return (
      <dialog {...rest} data-dialog-content="">
        <div data-dialog-grip="" aria-hidden="true"></div>
        <div data-dialog-edge="" aria-hidden="true"></div>
        {children}
      </dialog>
    )
  }
}
function Title(h: Handle<Props<'h2'>>) {
  return () => {
    const { children, ...rest } = h.props
    return (
      <h2 {...rest} data-dialog-title="">
        {children}
      </h2>
    )
  }
}
function Description(h: Handle<Props<'p'>>) {
  return () => {
    const { children, ...rest } = h.props
    return (
      <p {...rest} data-dialog-description="">
        {children}
      </p>
    )
  }
}
function Close(h: Handle<Props<'button'>>) {
  return () => {
    const { children, ...rest } = h.props
    return (
      <button {...rest} type="button" data-dialog-close="">
        {children}
      </button>
    )
  }
}
export const Dialog = { Root, Trigger, Content, Title, Description, Close }
