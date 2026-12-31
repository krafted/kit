import { dragGlass } from '../../lib/glass-drag'
import { Glass } from '@kit/react/glass'
import { Layers } from 'lucide-react'
import './glass.css'
export function GlassPreview() {
  return (
    <div className="glass-demo" ref={dragGlass}>
      <img data-glass-source="" src="/gallery/lake.jpg" alt="" draggable={false} />
      <Glass className="glass-example">
        <button type="button" aria-label="Glass. Drag or use arrow keys to move. Press Enter to center.">
          <Layers size={16} aria-hidden />
          Glass
        </button>
      </Glass>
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
      <h2 id="api-reference">API reference</h2>
      <p>
        Place a same-origin image with <code>data-glass-source</code> beside Glass and size it with{' '}
        <code>object-fit: cover</code> for WebGL refraction. Without a source image, Glass uses the browser’s
        backdrop effects. Style the surface with your own class. Use <code>--glass-tint</code> to set the
        background color and <code>--glass-blur</code> to soften detail behind the content. Menu and Command
        use translucent highlights. Text and icons keep their full opacity.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Glass preserves the semantics of its children. Use a stronger tint over busy backgrounds. Reduced
        transparency and forced colors use a solid surface.
      </p>
    </>
  )
}
