import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { glassPattern } from '../../lib/glass-pattern'
import { dragGlass } from '../../lib/glass-drag'
import { Glass } from '@kit/react/glass'
import { Layers } from 'lucide-react'
import './glass.css'
export function GlassPreview() {
  return (
    <div className="glass-demo" data-glass-scene="" ref={dragGlass}>
      <canvas ref={glassPattern} aria-hidden="true" />
      <Example>
        <Glass className="glass-example">
          <button type="button" aria-label="Glass. Drag or use arrow keys to move. Press Enter to center.">
            <Layers size={16} aria-hidden />
            Glass
          </button>
        </Glass>
      </Example>
    </div>
  )
}
export function GlassGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Drag the example or use the arrow keys to move it. Press Enter to center it. Wrap content in Glass and
        set the padding and corner radius on the surface. Place a textured background behind it to see the
        refraction. Kit uses this surface for menus, tooltips, Command, Composer.Box, selection actions and
        hover cards.
      </p>
      <h3>Choosing a material</h3>
      <p>
        Keep controls flat in forms and lists. Over photos, video or a canvas, give a standalone Button or
        Segmented control a glass material. For several actions, use a single glass Toolbar with flat controls
        inside. A thumb-free Slider works well for playback on that shared surface.
      </p>
      <p>
        Button uses the glass theme tokens and native backdrop blur. Use the Glass component for a refracting
        surface. See{' '}
        <a href="https://developer.apple.com/videos/play/wwdc2025/219/">
          Apple’s Liquid Glass design guidance
        </a>{' '}
        for examples of how to separate controls from content.
      </p>
      <ApiReference component="glass" />
      <p>
        Glass renders nearby backgrounds, text and images into a WebGL texture. For a photo, place a
        same-origin image with <code>data-glass-source</code> beside Glass and size it with{' '}
        <code>object-fit: cover</code> for a precise crop. Use <code>data-glass-scene</code> on a common
        ancestor to limit the area Kit inspects.
      </p>
      <p>
        The reconstructed backdrop approximates page content. Complex stacking, gradients and custom graphics
        can differ from the original. Glass falls back to native blur when WebGL is unavailable or it
        encounters unsupported media such as video or iframes.
      </p>
      <p>
        Style the surface with your own class. Use <code>--glass-tint</code> to set the background color and{' '}
        <code>--glass-blur</code> to soften detail behind the content. Menu and Command use translucent
        highlights. Text and icons keep their full opacity.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Glass preserves the semantics of its children. Use a stronger tint over busy backgrounds. Reduced
        transparency and forced colors use a solid surface.
      </p>
    </>
  )
}
