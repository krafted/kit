import { splitProps, onCleanup, onMount, type JSX } from 'solid-js'
import { classes, connectDialog, type DialogOptions, dialogAttrs } from '@kit/core/dialog'
function Root(props: JSX.IntrinsicElements['div'] & DialogOptions) {
  const [p, rest] = splitProps(props, [
    'size',
    'presentation',
    'material',
    'scaleSheet',
    'scaleBackground',
    'closeOnOutsideClick',
    'children',
  ])
  let el!: HTMLDivElement
  onMount(() => onCleanup(connectDialog(el)))
  return (
    <div
      {...rest}
      {...dialogAttrs(p)}
      ref={(node) => {
        el = node
      }}
      class={[classes.root, rest.class].join(' ')}
    >
      {p.children}
    </div>
  )
}
function Trigger(props: JSX.IntrinsicElements['button']) {
  const [p, rest] = splitProps(props, ['children'])
  return (
    <button {...rest} type="button" aria-haspopup="dialog" data-dialog-trigger="">
      {p.children}
    </button>
  )
}
function Content(props: JSX.IntrinsicElements['dialog']) {
  const [p, rest] = splitProps(props, ['children'])
  return (
    <dialog {...rest} data-dialog-content="">
      <div data-dialog-grip="" aria-hidden="true"></div>
      <div data-dialog-edge="" aria-hidden="true"></div>
      {p.children}
    </dialog>
  )
}
function Title(props: JSX.IntrinsicElements['h2']) {
  const [p, rest] = splitProps(props, ['children'])
  return (
    <h2 {...rest} data-dialog-title="">
      {p.children}
    </h2>
  )
}
function Description(props: JSX.IntrinsicElements['p']) {
  const [p, rest] = splitProps(props, ['children'])
  return (
    <p {...rest} data-dialog-description="">
      {p.children}
    </p>
  )
}
function Close(props: JSX.IntrinsicElements['button']) {
  const [p, rest] = splitProps(props, ['children'])
  return (
    <button {...rest} type="button" data-dialog-close="">
      {p.children}
    </button>
  )
}
export const Dialog = { Root, Trigger, Content, Title, Description, Close }
