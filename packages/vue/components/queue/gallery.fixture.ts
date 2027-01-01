import { Badge } from '../badge/badge'
import { Glass } from '../glass/glass'
import { Highlight } from '../highlight/highlight'
import { Kbd } from '../kbd/kbd'
import { Lightbox } from '../lightbox/lightbox'
import { Queue } from '../queue/queue'
import { Slider } from '../slider/slider'
import { Toggle } from '../toggle/toggle'
import { image, type Move } from '../../../core/lib/gallery-fixture'
import { createApp, h } from 'vue'
export function mountGallery(host: HTMLElement, move: Move) {
  const app = createApp(() =>
    h(Glass, null, () => [
      h('span', { 'data-badge': '' }, [h(Badge, { variant: 'accent' }, () => '2')]),
      h(Kbd, { keys: ['Command', 'K'] }),
      h(Slider, { 'aria-label': 'Playback position' }),

      h(Toggle, { 'aria-label': 'Alerts' }),
      h(Toggle, { 'aria-label': 'Locked', disabled: true }),
      h(Queue.Root, { onReorder: move }, () => [
        h(Queue.Item, { label: 'Move sky' }, () => h(Highlight, { text: 'Sky photo', query: 'Sky' })),
        h(Queue.Item, { label: 'Move sea' }, () => 'Sea photo'),
      ]),
      h(Lightbox.Root, null, () => [
        h(Lightbox.Trigger, { src: image, alt: 'Sky' }, () =>
          h(Queue.Attachment, { src: image, name: 'Sky' }),
        ),
        h(Lightbox.Trigger, { src: image, alt: 'Sea' }, () => 'Sea'),
      ]),
    ]),
  )
  app.mount(host)
  return () => app.unmount()
}
