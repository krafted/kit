import { X } from 'lucide-react'
import { observeFiles } from '@kit/core/queue'
import { useEffect, useState } from 'react'
import { Example } from './docs/examples/Example'
import { Queue } from '@kit/react/queue'
import { Lightbox } from '@kit/react/lightbox'
export function attachment(file: { name: string; src?: string; kind?: 'image' | 'video' }, key: string) {
  if (!file.src) return <Queue.Attachment key={key} name={file.name} />
  return (
    <Lightbox.Trigger key={key} src={file.src} alt={file.name} kind={file.kind}>
      {file.kind === 'video' ? (
        <video
          data-queue-thumbnail=""
          width="28"
          height="28"
          muted
          playsInline
          preload="metadata"
          src={file.src + '#t=0.1'}
        />
      ) : (
        <Queue.Attachment {...file} />
      )}
    </Lightbox.Trigger>
  )
}

type Thumbnail = { name: string; src?: string; kind?: 'image' | 'video' }
export type DraftFile = File | Thumbnail
function thumbnail(file: DraftFile): Thumbnail {
  if (!(file instanceof File)) return file
  return localFile(file)
}
function localFile(file: File): Thumbnail {
  const media = /^(image|video)\//.test(file.type)
  return {
    name: file.name,
    src: media ? URL.createObjectURL(file) : undefined,
    kind: file.type.startsWith('video/') ? 'video' : 'image',
  }
}
type Remove = (index: number) => void
function RemoveButton({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <button className="ak-remove" type="button" aria-label={'Remove ' + name} onClick={onRemove}>
      <X size={12} strokeWidth={2.5} aria-hidden />
    </button>
  )
}
function draftItem(file: Thumbnail, index: number, remove: Remove) {
  return (
    <span className="ak-attachment" key={file.name + index}>
      {attachment(file, file.name)}
      <RemoveButton name={file.name} onRemove={() => remove(index)} />
    </span>
  )
}
export function Files({ files, remove }: { files?: DraftFile[]; remove?: Remove }) {
  const draft = !!remove
  const [items, set] = useState<Thumbnail[]>([])
  useEffect(() => {
    const next = files?.map(thumbnail) ?? []
    set(next)
    return () =>
      next.forEach((file) => {
        if (file.src?.startsWith('blob:')) URL.revokeObjectURL(file.src)
      })
  }, [files])
  if (!items.length) return null
  return (
    <span style={{ display: 'contents' }} ref={draft ? observeFiles : undefined}>
      <Example>
        <Lightbox.Root {...groupProps(draft)}>
          {items.map((file, i) => (remove ? draftItem(file, i, remove) : attachment(file, file.name + i)))}
        </Lightbox.Root>
      </Example>
    </span>
  )
}
function groupProps(draft?: boolean) {
  return draft
    ? { className: 'ak-attachments', 'aria-label': 'Draft attachments' }
    : { className: 'queue-files', 'aria-label': 'Message attachments' }
}
