import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { attachment } from '../QueueAttachment'
import { Queue } from '@kit/react/queue'
import { Truncate } from '@kit/react/truncate'
import { useState } from 'react'
import { moveItem } from '../../lib/useDemo'
import { Lightbox } from '@kit/react/lightbox'
import { gallery } from './LightboxGuide'
import './queue.css'

const messages = [
  { text: 'Choose a cover photo', files: gallery.slice(0, 2) },
  { text: 'Review the draft', files: [{ name: 'Notes.md' }, { name: 'Draft.pdf' }] },
  { text: 'Trim the video', files: [gallery[2]] },
]
export function QueuePreview() {
  const [items, set] = useState(messages)
  return (
    <Example>
      <Queue.Root className="queue-preview" onReorder={(from, to) => set((list) => moveItem(list, from, to))}>
        {items.map((item) => (
          <Queue.Item key={item.text} label={'Move: ' + item.text}>
            <Truncate>{item.text}</Truncate>
            <Lightbox.Root aria-label={item.text}>
              {item.files.map((file) => attachment(file, file.name))}
            </Lightbox.Root>
          </Queue.Item>
        ))}
      </Queue.Root>
    </Example>
  )
}
export function QueueGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Put a <code>Queue.Item</code> around each message. Add thumbnails and actions after the text. The list
        fits inside <code>Composer.Addon</code> without an extra surface.
      </p>
      <p>
        Group image and video triggers in a <a href="/docs/lightbox">Lightbox</a> inside each item to preview
        its media together.
      </p>
      <ApiReference component="queue" />
      <p>
        <code>Queue.Root</code> calls <code>onReorder(from, to)</code> with zero-based positions. In Vue
        listen for <code>@reorder</code>. Lit sends <code>from</code> and <code>to</code> in the event detail.
        Move the item in your state and render the new order with stable keys.
      </p>
      <p>
        Give <code>Queue.Attachment</code> a file <code>name</code> for a Pierre icon. Pass an image URL as{' '}
        <code>src</code> to show a cropped thumbnail instead.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Use a unique <code>label</code> for each move handle. Drag it, focus it and press Up or Down, or tap
        two handles to move the first message to the second position. Escape cancels a pending move.
      </p>
    </>
  )
}
