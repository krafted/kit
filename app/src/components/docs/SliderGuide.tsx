import { Slider } from '@kit/react/slider'
import { useState } from 'react'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { PreviewControls, Choice } from './PreviewControls'
import './slider-example.css'

export function SliderPreview() {
  const [size, resize] = useState<'sm' | 'md' | 'lg'>('md')
  const [state, change] = useState<'enabled' | 'disabled'>('enabled')
  const [stops, mark] = useState<'on' | 'off'>('on')
  return (
    <div className="slider-example">
      <div className="slider-sample">
        <Example>
          <Slider
            aria-label="Playback position"
            size={size}
            stops={stops === 'on' ? [20, 40, 60, 80] : undefined}
            disabled={state === 'disabled'}
          />
        </Example>
      </div>
      <PreviewControls>
        <Choice label="Size" options={['sm', 'md', 'lg'] as const} value={size} change={resize} />
        <Choice label="Stops" options={['on', 'off'] as const} value={stops} change={mark} />
        <Choice label="State" options={['enabled', 'disabled'] as const} value={state} change={change} />
      </PreviewControls>
    </div>
  )
}
export function SliderGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Set <code>min</code> and <code>max</code> to the first and last frame. Use <code>stops</code> for
        chapter markers and <code>step</code> for the increment. For five evenly spaced positions from 0 to
        100, use a step of 25. Set <code>--slider-color</code> to theme the fill.
      </p>
      <ApiReference component="slider" />
      <p>
        Listen for the native input event to scrub and change to commit. In React use onChange for live
        updates. Pass the current playback position as <code>value</code>, use <code>v-model</code> in Vue or{' '}
        <code>bind:value</code> in Svelte.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Give the range a label. Use the arrow keys to adjust it and Home or End to jump to its limits. Provide{' '}
        <code>aria-valuetext</code> (Lit <code>valueText</code>) when a timestamp is easier to understand than
        a frame number.
      </p>
    </>
  )
}
