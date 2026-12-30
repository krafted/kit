import { Queue } from '@kit/react/queue'
import { Lightbox } from '@kit/react/lightbox'
export function Attachment({ file }: { file: { name: string; src?: string; kind?: 'image' | 'video' } }) {
  if (!file.src) return <Queue.Attachment name={file.name} />
  return (
    <Lightbox.Trigger src={file.src} alt={file.name} kind={file.kind}>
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
