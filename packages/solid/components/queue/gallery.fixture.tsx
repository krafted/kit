import { Badge } from '../badge/badge'
import { Glass } from '../glass/glass'
import { Highlight } from '../highlight/highlight'
import { Kbd } from '../kbd/kbd'
import { Lightbox } from '../lightbox/lightbox'
import { Queue } from '../queue/queue'
import { Slider } from '../slider/slider'
import { Toggle } from '../toggle/toggle'
import { image, type Move } from '../../../core/lib/gallery-fixture'
import { render } from 'solid-js/web'
export function mountGallery(host: HTMLElement, move: Move) {
  return render(
    () => (
      <Glass>
        <span data-badge="">
          <Badge variant="accent">2</Badge>
        </span>
        <Kbd keys={['Command', 'K']} />
        <Slider aria-label="Playback position" />

        <Toggle aria-label="Alerts" />
        <Toggle aria-label="Locked" disabled />
        <Queue.Root onReorder={move}>
          <Queue.Item label="Move sky">
            <Highlight text="Sky photo" query="Sky" />
          </Queue.Item>
          <Queue.Item label="Move sea">Sea photo</Queue.Item>
        </Queue.Root>
        <Lightbox.Root>
          <Lightbox.Trigger src={image} alt="Sky">
            <Queue.Attachment src={image} name="Sky" />
          </Lightbox.Trigger>
          <Lightbox.Trigger src={image} alt="Sea">
            Sea
          </Lightbox.Trigger>
        </Lightbox.Root>
      </Glass>
    ),
    host,
  )
}
