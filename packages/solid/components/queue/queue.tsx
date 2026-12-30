import { onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { classes, connectQueue, thumbnail, type AttachmentProps, type QueueOptions } from '@kit/core/queue'
type Props = JSX.HTMLAttributes<HTMLDivElement>
function Root(props: Props & QueueOptions) {
  const [p, rest] = splitProps(props, ['class', 'children', 'onReorder'])
  let root!: HTMLDivElement
  onMount(() => onCleanup(connectQueue(root, (from, to) => p.onReorder(from, to))))
  return (
    <div
      role="list"
      aria-label="Queued messages"
      {...rest}
      ref={(el) => {
        root = el
      }}
      data-queue=""
      class={[classes.root, p.class].join(' ')}
    >
      {p.children}
      <span data-queue-status="" role="status" />
    </div>
  )
}
function Item(props: Props & { label: string }) {
  const [p, rest] = splitProps(props, ['class', 'children', 'label'])
  return (
    <div role="listitem" {...rest} data-queue-item="" class={[classes.item, p.class].join(' ')}>
      <button
        type="button"
        data-queue-handle=""
        aria-label={p.label}
        aria-pressed="false"
        aria-keyshortcuts="ArrowUp ArrowDown"
      />
      {p.children}
    </div>
  )
}
function Attachment(props: AttachmentProps) {
  return <img {...thumbnail(props)} />
}
export const Queue = { Root, Item, Attachment }
