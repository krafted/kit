import { useSetting } from './DemoSource'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { useShimmerWord } from '../../lib/use-shimmer-word'
import { Hint } from '../Hint'
import { PreviewControls, Choice } from './PreviewControls'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Crossfade } from '@kit/react/crossfade'
import { Shimmer } from '@kit/react/shimmer'
import { Truncate } from '@kit/react/truncate'
import { Button } from '@kit/react/button'
import { Pause, Play } from 'lucide-react'
import './shimmer.css'

export function ShimmerPreview() {
  const [speed, setSpeed] = useState('120 px/s')
  const [paused, toggle] = useState(false)
  useSetting('Paused', String(paused))
  const word = useShimmerWord(paused)
  const label = paused ? 'Play shimmer' : 'Pause shimmer'
  return (
    <div className="shimmer-demo">
      <div className="shimmer-sample">
        <Example>
          <Shimmer speed={paused ? 0 : parseFloat(speed)}>
            <Crossfade className="shimmer-word">{word}</Crossfade>
          </Shimmer>
        </Example>
      </div>
      <PreviewControls>
        <Choice
          label="Speed"
          options={['40 px/s', '80 px/s', '120 px/s', '160 px/s', '240 px/s', '320 px/s']}
          value={speed}
          change={setSpeed}
        />
        <Hint label={label}>
          <Button
            size="sm"
            variant="outline"
            shape="square"
            aria-label={label}
            onClick={() => toggle(!paused)}
          >
            {playbackIcon(paused)}
          </Button>
        </Hint>
      </PreviewControls>
    </div>
  )
}
export function ShimmerGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Wrap <Link to="/docs/truncate">Truncate</Link> in <code>Shimmer</code> to sweep across the visible
        part of a long label. Hover or focus the line below. The text scrolls through one highlight, even when
        the next copy appears.
      </p>
      <div className="primitive-demo">
        <div className="shimmer-truncate">
          <Example>
            <Shimmer>
              <Truncate>
                Reviewing the pull request and checking the latest changes to the keyboard shortcuts…
              </Truncate>
            </Shimmer>
          </Example>
        </div>
      </div>
      <ApiReference component="shimmer" />
      <p>
        <code>speed</code> sets the highlight’s speed in pixels per second. The default is 120. Set it to zero
        for static text. Longer labels take longer to cross. The highlight leaves the text completely before
        it starts again.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Shimmer preserves the original text and respects reduced motion and forced colors. Use a readable text
        color and provide a pause control for continuous animation. Set <code>role="status"</code> for updates
        that should be announced.
      </p>
    </>
  )
}

function playbackIcon(paused: boolean) {
  return paused ? <Play size={14} /> : <Pause size={14} />
}
