import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, connectTruncate, type TruncateOptions } from '@kit/core/truncate'

export function Truncate(props: JSX.HTMLAttributes<HTMLSpanElement> & TruncateOptions) {
  const [local, rest] = splitProps(props, ['class', 'children', 'variant', 'position'])
  let root!: HTMLSpanElement
  onMount(() => onCleanup(connectTruncate(root)))
  return (
    <span
      {...rest}
      data-truncate-variant={local.variant}
      data-truncate-position={local.position}
      class={classes.root + ' ' + (local.class ?? '')}
      ref={(el) => {
        root = el
      }}
    >
      <span class={classes.track}>
        <span>{local.children}</span>
      </span>
    </span>
  )
}
