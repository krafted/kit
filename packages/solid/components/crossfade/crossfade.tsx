import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, connectCrossfade, type CrossfadeOptions } from '@kit/core/crossfade'

export function Crossfade(props: JSX.HTMLAttributes<HTMLSpanElement> & CrossfadeOptions) {
  const [local, rest] = splitProps(props, ['class', 'duration', 'children'])
  let root!: HTMLSpanElement
  onMount(() => onCleanup(connectCrossfade(root)))
  return (
    <span
      {...rest}
      class={classes.root + ' ' + (local.class ?? '')}
      data-crossfade-duration={local.duration}
      ref={(el) => {
        root = el
      }}
    >
      <span data-crossfade-current="">{local.children}</span>
    </span>
  )
}
