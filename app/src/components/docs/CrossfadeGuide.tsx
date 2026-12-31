import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Crossfade } from '@kit/react/crossfade'
import { Button } from '@kit/react/button'
import { Repeat2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'

const states = ['Draft', 'In review', 'Published']
export function CrossfadePreview() {
  const [step, setStep] = useState(1)
  return (
    <Example>
      <Button
        className="publish-state"
        variant="outline"
        shape="pill"
        aria-label={'Change status, currently ' + states[step]}
        onClick={() => setStep((n) => (n + 1) % states.length)}
      >
        <span className="publish-dot" data-step={step} aria-hidden />
        <Crossfade role="status" style={{ width: '4.8em', textAlign: 'center' }}>
          {states[step]}
        </Crossfade>
        <Repeat2 size={16} aria-hidden />
      </Button>
    </Example>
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
      <ApiReference component="crossfade" />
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
