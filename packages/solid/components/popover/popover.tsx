import { onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { classes, connectPopover, type PopoverOptions } from '@kit/core/popover'
type Props = JSX.HTMLAttributes<HTMLSpanElement>
function Root(props: Props) {
  let root!: HTMLSpanElement
  const [local, rest] = splitProps(props, ['class'])
  onMount(() => onCleanup(connectPopover(root)))
  return (
    <span
      {...rest}
      class={classes.root + ' ' + (local.class ?? '')}
      ref={(el) => {
        root = el
      }}
    />
  )
}
function Content(props: Props & PopoverOptions) {
  const [p, rest] = splitProps(props, [
    'children',
    'class',
    'side',
    'align',
    'activation',
    'sideOffset',
    'alignOffset',
  ])
  return (
    <span
      {...rest}
      class={classes.content + ' ' + (p.class ?? '')}
      data-kit-popover=""
      role="region"
      popover="auto"
      data-activation={p.activation}
      data-side={p.side}
      data-align={p.align}
      data-side-offset={p.sideOffset}
      data-align-offset={p.alignOffset}
    >
      <span data-popover-body="">{p.children}</span>
    </span>
  )
}
export const Popover = { Root, Content }
