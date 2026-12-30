import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectTruncate } from '@kit/core/truncate'
export function Truncate(h: Handle<Props<'span'>>) {
  return () => {
    const { class: cls, children, ...p } = h.props
    return (
      <span
        {...p}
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
