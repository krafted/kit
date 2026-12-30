import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, connectTruncate } from '@kit/core/truncate'

export function Truncate(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  let root!: HTMLSpanElement
  onMount(() => onCleanup(connectTruncate(root)))
  return (
    <span
      {...rest}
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
