import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectShimmer, type ShimmerOptions } from '@kit/core/shimmer'
export function Shimmer(h: Handle<Props<'span'> & ShimmerOptions>) {
  return () => {
    const { speed, class: cls, children, ...p } = h.props
    return (
      <span
        {...p}
        mix={[
          p.mix,
          ref((node, signal) => signal.addEventListener('abort', connectShimmer(node as HTMLElement))),
        ]}
        class={[classes.root, cls].join(' ')}
        data-shimmer-speed={speed}
      >
        <span data-shimmer-band="">
          <span data-shimmer-text="">{children}</span>
        </span>
      </span>
    )
  }
}
