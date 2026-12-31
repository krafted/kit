import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Toggle } from '@kit/react/toggle'
import { useState } from 'react'
import { PreviewControls, Choice } from './PreviewControls'
import './toggle-example.css'

export function TogglePreview() {
  const [size, resize] = useState<'sm' | 'md' | 'lg'>('md')
  const [state, change] = useState<'enabled' | 'disabled'>('enabled')
  return (
    <div className="toggle-example">
      <label>
        Notifications
        <Example>
          <Toggle name="alerts" size={size} defaultChecked disabled={state === 'disabled'} />
        </Example>
      </label>
      <PreviewControls>
        <Choice label="Size" options={['sm', 'md', 'lg'] as const} value={size} change={resize} />
        <Choice label="State" options={['enabled', 'disabled'] as const} value={state} change={change} />
      </PreviewControls>
    </div>
  )
}
export function ToggleGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Wrap Toggle and its visible text in a label. Press and drag the thumb to preview a change. Release to
        commit it.
      </p>
      <ApiReference component="toggle" />
      <p>
        Choose <code>sm</code> (50 × 22), <code>md</code> (64 × 28, default) or <code>lg</code> (76 × 34) with{' '}
        <code>size</code>. Set <code>--toggle-color</code> on a parent to change the on color.
      </p>
      <p>
        The native checkbox supports <code>name</code>, <code>value</code>, <code>required</code> and{' '}
        <code>disabled</code>. Use <code>checked</code> and a change handler to manage state,{' '}
        <code>v-model</code> in Vue or <code>bind:checked</code> in Svelte.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Tab to the switch and press Space to toggle it. Keep the label the same in both states. For a
        standalone switch, provide <code>aria-label</code> or the Lit <code>label</code> attribute.
      </p>
    </>
  )
}
