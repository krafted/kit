import { Slider } from '@kit/react/slider'
import { useState } from 'react'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { PreviewControls, Choice } from './PreviewControls'
import './slider-example.css'

export function SliderPreview() {
  const [variant, select] = useState<'default' | 'scrubber'>('default')
  const [size, resize] = useState<'sm' | 'md' | 'lg'>('md')
  const [state, change] = useState<'enabled' | 'disabled'>('enabled')
  const [tooltip, hint] = useState<'on' | 'off'>('on')
  const [stops, mark] = useState<'on' | 'off'>('on')
  return (
    <div className="slider-example">
      <div className="slider-sample">
        <Example>
          <Slider
            tooltip={tooltip === 'on'}
            variant={variant}
            aria-label="Playback position"
            size={size}
            stops={stops === 'on' ? [20, 40, 60, 80] : undefined}
            disabled={state === 'disabled'}
          />
        </Example>
      </div>
      <PreviewControls>
        <Choice label="Variant" options={['default', 'scrubber'] as const} value={variant} change={select} />
        <Choice label="Size" options={['sm', 'md', 'lg'] as const} value={size} change={resize} />
        <Choice label="Stops" options={['on', 'off'] as const} value={stops} change={mark} />
        <Choice label="Tooltip" options={['on', 'off'] as const} value={tooltip} change={hint} />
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
      <p>
        Use <code>variant="scrubber"</code> for playback or volume. The rail expands while pressed and uses
        the surrounding text color. Use the default thumb for settings where the handle helps people discover
        the control.
      </p>
      <p>
        Enable <code>tooltip</code> to follow the value while dragging or adjusting with the keyboard. It
        shows the number or your live <code>aria-valuetext</code> for a formatted value like a timestamp.
        Escape dismisses it.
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
