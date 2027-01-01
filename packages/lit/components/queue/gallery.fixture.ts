import '../badge/badge'
import '../glass/glass'
import '../highlight/highlight'
import '../kbd/kbd'
import '../lightbox/lightbox'
import '../queue/queue'
import '../slider/slider'
import '../toggle/toggle'
import { image, type Move } from '../../../core/lib/gallery-fixture'
import { html, render, nothing } from 'lit'
export function mountGallery(host: HTMLElement, move: Move) {
  function reorder({ detail }: CustomEvent<{ from: number; to: number }>) {
    move(detail.from, detail.to)
  }
  render(
    html`<kit-glass>
      <span data-badge><kit-badge variant="accent">2</kit-badge></span>
      <kit-kbd .keys=${['Command', 'K']}></kit-kbd>
      <kit-slider label="Playback position"></kit-slider>
      <kit-toggle label="Alerts"></kit-toggle><kit-toggle label="Locked" disabled></kit-toggle>
      <kit-queue @reorder=${reorder}>
        <kit-queue-item label="Move sky"
          ><kit-highlight text="Sky photo" query="Sky"></kit-highlight
        ></kit-queue-item>
        <kit-queue-item label="Move sea">Sea photo</kit-queue-item></kit-queue
      >
      <kit-lightbox>
        <kit-lightbox-trigger src=${image} alt="Sky"
          ><kit-queue-attachment src=${image} name="Sky"></kit-queue-attachment
        ></kit-lightbox-trigger>
        <kit-lightbox-trigger src=${image} alt="Sea">Sea</kit-lightbox-trigger>
      </kit-lightbox></kit-glass
    >`,
    host,
  )
  return () => {
    render(nothing, host)
  }
}
