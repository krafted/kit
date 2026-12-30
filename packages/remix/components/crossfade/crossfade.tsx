import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectCrossfade, type CrossfadeOptions } from '@kit/core/crossfade'
export function Crossfade(h: Handle<Props<'span'> & CrossfadeOptions>) {
  return () => {
    const { duration, class: cls, children, ...p } = h.props
    return (
      <span
        {...p}
        mix={[
          p.mix,
          ref((node, signal) => signal.addEventListener('abort', connectCrossfade(node as HTMLElement))),
        ]}
        class={[classes.root, cls].join(' ')}
        data-crossfade-duration={duration}
      >
        <span data-crossfade-current="">{children}</span>
      </span>
    )
  }
}
