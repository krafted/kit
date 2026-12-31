export { gallery } from '../../lib/examples/gallery'
import { gallery } from '../../lib/examples/gallery'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Lightbox } from '@kit/react/lightbox'
import { Play } from 'lucide-react'
import './lightbox.css'

export function LightboxPreview() {
  return (
    <Example>
      <Lightbox.Root className="gallery-example" aria-label="Nature gallery">
        {gallery.map(({ src, alt, kind }) => (
          <Lightbox.Trigger key={src} src={src} alt={alt} kind={kind}>
            {kind === 'image' ? (
              <img src={src} alt="" draggable={false} />
            ) : (
              <>
                <video muted playsInline preload="metadata" src={src + '#t=0.1'} />
                <Play size={16} aria-hidden fill="currentColor" />
              </>
            )}
          </Lightbox.Trigger>
        ))}
      </Lightbox.Root>
    </Example>
  )
}
export function LightboxGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Wrap related thumbnails in one <code>Lightbox.Root</code>. Each <code>Lightbox.Trigger</code> opens
        its full-size source. Use a separate root per queued message to keep its attachments together.
      </p>
      <ApiReference component="lightbox" />
      <p>
        Give the trigger a <code>src</code> and descriptive <code>alt</code>. For video, set{' '}
        <code>kind="video"</code> and optionally supply a <code>poster</code>. The trigger accepts your own
        thumbnail or other content.
      </p>
      <p>
        Swipe left or right to browse the gallery. Drag down to return to the current thumbnail. Pinch to
        zoom, drag or scroll to pan, or double-click an image to switch between fit and 200%. The percentage
        button resets the view.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Use Left and Right to cycle, + and − to zoom, 0 to reset and Escape to close. The dialog returns focus
        to the opener. Motion is disabled when reduced motion is preferred.
      </p>
    </>
  )
}
