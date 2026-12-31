import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, toolbarAttrs, toolbarClass, connectToolbar, type ToolbarOptions } from '@kit/core/toolbar'
type Props = JSX.HTMLAttributes<HTMLDivElement>
function Root(props: Props & ToolbarOptions) {
  const [p, rest] = splitProps(props, ['orientation', 'material', 'size', 'class'])
  let root!: HTMLDivElement
  onMount(() => onCleanup(connectToolbar(root)))
  return (
    <div
      {...rest}
      ref={(el) => {
        root = el
      }}
      role="toolbar"
      {...toolbarAttrs(p)}
      class={toolbarClass(p.material) + ' ' + (p.class ?? '')}
    />
  )
}
function Group(props: Props) {
  return <div {...props} role="group" class={classes.group + ' ' + (props.class ?? '')} />
}
function Separator(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} aria-hidden="true" class={classes.separator + ' ' + (props.class ?? '')} />
}
export const Toolbar = { Root, Group, Separator }
