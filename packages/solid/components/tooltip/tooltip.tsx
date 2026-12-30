import { onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { classes, connectTooltip, type TooltipOptions } from '@kit/core/tooltip'
type Props = JSX.HTMLAttributes<HTMLSpanElement>
function Root(props: Props) {
  let root!: HTMLSpanElement
  const [local, rest] = splitProps(props, ['class'])
  onMount(() => onCleanup(connectTooltip(root)))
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
function Content(props: Props & TooltipOptions) {
  const [p, rest] = splitProps(props, ['children', 'class', 'side', 'align', 'sideOffset', 'alignOffset'])
  return (
    <span
      {...rest}
      class={classes.content + ' ' + (p.class ?? '')}
      data-kit-tip=""
      role="tooltip"
      popover="manual"
      data-side={p.side}
      data-align={p.align}
      data-side-offset={p.sideOffset}
      data-align-offset={p.alignOffset}
    >
      <span data-tip-label="">{p.children}</span>
    </span>
  )
}
export const Tooltip = { Root, Content }
