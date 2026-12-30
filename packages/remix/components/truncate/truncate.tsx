import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectTruncate, type TruncateOptions } from '@kit/core/truncate'
export function Truncate(h: Handle<Props<'span'> & TruncateOptions>) {
  return () => {
    const { class: cls, children, variant, position, ...p } = h.props
    return (
      <span
        {...p}
        data-truncate-variant={variant}
        data-truncate-position={position}
        mix={[
          p.mix,
          ref((node, signal) => signal.addEventListener('abort', connectTruncate(node as HTMLElement))),
        ]}
        class={[classes.root, cls].join(' ')}
      >
        <span class={classes.track}>
          <span>{children}</span>
        </span>
      </span>
    )
  }
}
