import { Crossfade } from '@kit/react/crossfade'
import { Button } from '@kit/react/button'
import { RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'

const states = ['Draft', 'In review', 'Published']
export function CrossfadePreview() {
  const [step, setStep] = useState(0)
  return (
    <Button variant="outline" onClick={() => setStep((n) => (n + 1) % states.length)}>
      <RefreshCw size={14} aria-hidden />
      <Crossfade role="status" style={{ width: '5em' }}>
        {states[step]}
      </Crossfade>
    </Button>
  )
}
export function CrossfadeGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Click the preview to cycle through publishing states. Keep Crossfade mounted and change its text to
        blend between labels. Reserve enough width for the longest label to keep nearby controls still. See{' '}
        <Link to="/docs/shimmer">Shimmer</Link> for a rotating example.
      </p>
      <h2 id="api-reference">API Reference</h2>
      <p>
        Pass plain text as children. The first value appears immediately. Set <code>duration</code> in
        milliseconds to adjust the fade. It defaults to 220. Set it to zero for instant changes.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Only the current text is available to screen readers. Use <code>role="status"</code> for meaningful
        updates. Reduced motion and forced colors disable the transition.
      </p>
    </>
  )
}
