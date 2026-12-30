import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, connectShimmer, type ShimmerOptions } from '@kit/core/shimmer'

export function Shimmer(props: JSX.HTMLAttributes<HTMLSpanElement> & ShimmerOptions) {
  const [local, rest] = splitProps(props, ['class', 'speed', 'children'])
  let root!: HTMLSpanElement
  onMount(() => onCleanup(connectShimmer(root)))
  return (
    <span
      {...rest}
      class={classes.root + ' ' + (local.class ?? '')}
      data-shimmer-speed={local.speed}
      ref={(el) => {
        root = el
      }}
    >
      <span data-shimmer-band="">
        <span data-shimmer-text="">{local.children}</span>
      </span>
    </span>
  )
}
