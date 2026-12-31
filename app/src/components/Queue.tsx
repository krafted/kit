import { Attachment } from './QueueAttachment'
import { Lightbox } from '@kit/react/lightbox'
import { Queue as List } from '@kit/react/queue'
import { useEffect } from 'react'
import { Menu } from '@kit/react/menu'
import { Hint } from './Hint'
import { Truncate } from '@kit/react/truncate'
import { useState, useLayoutEffect } from 'react'
import { CornerDownRight, Ellipsis, Pencil, Trash2 } from 'lucide-react'
export type Entry = { id: number; text: string; files?: File[] }
type Props = {
  editingId?: number
  entries: Entry[]
  reorder: (from: number, to: number) => void
  remove: (id: number) => void
  edit: (item: Entry) => void
  steer: (item: Entry) => void
}
export function Queue({ editingId, entries, edit, steer, remove, reorder }: Props) {
  const [last, remember] = useState(entries)
  useLayoutEffect(() => {
    if (entries.length) remember(entries)
  }, [entries])

  const leaving = entries.length === 0
  const visible = leaving ? last : entries
  if (!visible.length) return null
  return (
    <List.Root onReorder={reorder} className="queue" inert={leaving} onAnimationEnd={() => remember([])}>
      {visible.map((item, index) => (
        <List.Item
          aria-current={editingId === item.id || undefined}
          key={item.id}
          label={'Move message ' + (index + 1)}
        >
          <Truncate>{item.text.replace(/\[([^\]]+)\]\(kit:[^()\s]+\)/g, '$1')}</Truncate>
          <Files files={item.files} />
          <RowActions
            item={item}
            index={index}
            steer={steer}
            edit={edit}
            remove={remove}
            editingId={editingId}
          />
        </List.Item>
      ))}
    </List.Root>
  )
}
function RowActions({
  item,
  index,
  steer,
  edit,
  remove,
  editingId,
}: Omit<ActionProps, 'locked'> & Pick<Props, 'remove' | 'editingId'>) {
  if (item.id === editingId)
    return (
      <div className="queue-editing" role="status">
        <Pencil size={12} aria-hidden />
        Editing
      </div>
    )
  return (
    <div className="queue-actions">
      <MessageActions locked={editingId !== undefined} item={item} index={index} steer={steer} edit={edit} />
      <Hint label="Delete message">
        <button
          className="queue-action queue-delete"
          type="button"
          aria-label={`Delete message ${index + 1}`}
          onClick={() => remove(item.id)}
        >
          <Trash2 />
        </button>
      </Hint>
    </div>
  )
}
function LocalFile({ file }: { file: File }) {
  const [src, set] = useState<string>()
  useEffect(() => {
    if (!/^(image|video)\//.test(file.type)) return
    const url = URL.createObjectURL(file)
    set(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  return (
    <Attachment file={{ name: file.name, src, kind: file.type.startsWith('video/') ? 'video' : 'image' }} />
  )
}

function Files({ files }: { files?: File[] }) {
  if (!files?.length) return null
  return (
    <Lightbox.Root aria-label="Message attachments" className="queue-files">
      {files.map((file, i) => (
        <LocalFile key={i} file={file} />
      ))}
    </Lightbox.Root>
  )
}

type ActionProps = Pick<Props, 'steer' | 'edit'> & { item: Entry; index: number; locked: boolean }
function MessageActions({ locked, item, index, steer, edit }: ActionProps) {
  return (
    <>
      <Hint label="Use immediately">
        <button
          type="button"
          className="queue-action queue-direct"
          aria-label={`Steer with message ${index + 1}`}
          onClick={() => steer(item)}
        >
          <CornerDownRight />
          Steer
        </button>
      </Hint>
      <Hint label={locked ? 'Save or cancel the current edit first' : 'Edit message'}>
        <button
          className="queue-action queue-direct"
          type="button"
          disabled={locked}
          aria-label={`Edit message ${index + 1}`}
          onClick={() => edit(item)}
        >
          <Pencil />
        </button>
      </Hint>

      <MoreActions locked={locked} item={item} index={index} steer={steer} edit={edit} />
    </>
  )
}
function MoreActions({ locked, item, index, steer, edit }: ActionProps) {
  return (
    <Menu.Root className="queue-more">
      <Menu.Trigger
        className="queue-action"
        variant="ghost"
        size="sm"
        shape="square"
        aria-label={`More actions for message ${index + 1}`}
      >
        <Ellipsis />
      </Menu.Trigger>
      <Menu.Content aria-label="Message actions" side="top">
        <Menu.Item onClick={() => steer(item)}>
          <Menu.Icon>
            <CornerDownRight />
          </Menu.Icon>
          Steer
        </Menu.Item>
        <Menu.Item disabled={locked} onClick={() => edit(item)}>
          <Menu.Icon>
            <Pencil />
          </Menu.Icon>
          Edit
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  )
}
