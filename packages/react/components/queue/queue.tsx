'use client'
import { useLayoutEffect, useRef, type ComponentProps } from 'react'
import { classes, connectQueue, thumbnail, type AttachmentProps, type QueueOptions } from '@kit/core/queue'

function Root({ onReorder, className, children, ...props }: ComponentProps<'div'> & QueueOptions) {
  const root = useRef<HTMLDivElement>(null)
  const move = useRef(onReorder)
  useLayoutEffect(() => {
    move.current = onReorder
  }, [onReorder])
  useLayoutEffect(() => connectQueue(root.current!, (from, to) => move.current(from, to)), [])
  return (
    <div
      role="list"
      aria-label="Queued messages"
      {...props}
      ref={root}
      data-queue=""
      className={[classes.root, className].join(' ')}
    >
      {children}
      <span data-queue-status="" role="status" />
    </div>
  )
}
function Item({ label, children, className, ...props }: ComponentProps<'div'> & { label: string }) {
  return (
    <div role="listitem" {...props} data-queue-item="" className={[classes.item, className].join(' ')}>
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
function Attachment(props: AttachmentProps) {
  const { class: cls, ...image } = thumbnail(props)
  return <img {...image} className={cls} />
}
export const Queue = { Root, Item, Attachment }
