import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectQueue, thumbnail, type AttachmentProps, type QueueOptions } from '@kit/core/queue'
function Root(h: Handle<Props<'div'> & QueueOptions>) {
  const attach = ref((node, signal) =>
    signal.addEventListener(
      'abort',
      connectQueue(node as HTMLElement, (from, to) => h.props.onReorder(from, to)),
    ),
  )
  return () => {
    const { onReorder, children, ...p } = h.props
    return (
      <div
        role="list"
        aria-label="Queued messages"
        {...p}
        mix={[p.mix, attach]}
        data-queue=""
        class={[classes.root, p.class].join(' ')}
      >
        {children}
        <span data-queue-status="" role="status" />
      </div>
    )
  }
}
function Item(h: Handle<Props<'div'> & { label: string }>) {
  return () => {
    const { label, children, ...p } = h.props
    return (
      <div role="listitem" {...p} data-queue-item="" class={[classes.item, p.class].join(' ')}>
        <button
          type="button"
          data-queue-handle=""
          aria-label={label}
          aria-pressed="false"
          aria-keyshortcuts="ArrowUp ArrowDown"
        />
        {children}
      </div>
    )
  }
}
function Attachment(h: Handle<AttachmentProps>) {
  return () => <img {...thumbnail(h.props)} />
}
export const Queue = { Root, Item, Attachment }
