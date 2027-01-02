import { useState } from 'react'
import { Field } from '@kit/react/field'
import { Button } from '@kit/react/button'
import { topics, access, message, layout, actions } from '../../lib/examples/field'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Choice, PreviewControls } from './PreviewControls'
import './field-example.css'

const examples = ['updates', 'access', 'files'] as const
type Size = 'sm' | 'md' | 'lg'
function updates(size: Size) {
  return (
    <>
      <Field size={size}>
        <label>
          Email address
          <input
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            aria-describedby="email-error"
          />
        </label>
        <small data-error="" id="email-error">
          {message}
        </small>
      </Field>
      <Field size={size}>
        <label>
          Notifications
          <select name="frequency">
            {topics.map((text) => (
              <option key={text}>{text}</option>
            ))}
          </select>
        </label>
      </Field>
      <Field size={size}>
        <label>
          <input name="replies" type="checkbox" />
          Include replies
        </label>
      </Field>
    </>
  )
}
function permissions(size: Size) {
  return (
    <>
      <Field size={size}>
        <fieldset>
          <legend>Project access</legend>
          {access.map((value) => (
            <label key={value}>
              <input type="radio" name="access" value={value} required />
              {value}
            </label>
          ))}
        </fieldset>
      </Field>
      <Field size={size}>
        <label>
          Seat limit
          <input type="number" name="seats" min="1" max="10" placeholder="1–10" />
        </label>
      </Field>
    </>
  )
}
function files(size: Size) {
  return (
    <>
      <Field size={size}>
        <label>
          Attachment
          <input type="file" name="attachment" />
        </label>
      </Field>
      <Field size={size}>
        <label>
          Notes
          <textarea name="notes" rows={3} placeholder="Add a short description…" />
        </label>
      </Field>
    </>
  )
}
const controls = { updates, access: permissions, files }
export function FieldPreview() {
  const [size, resize] = useState<Size>('md')
  const [example, choose] = useState<(typeof examples)[number]>('updates')
  const [state, change] = useState<'enabled' | 'disabled'>('enabled')
  return (
    <div className="field-example">
      <div className="field-stage">
        <form
          style={layout}
          key={example}
          onInput={(event) => {
            event.currentTarget.querySelector('output')!.value = ''
          }}
          onSubmit={(event) => {
            event.preventDefault()
            event.currentTarget.querySelector('output')!.value = 'Looks good'
          }}
        >
          <fieldset style={{ display: 'contents' }} disabled={state === 'disabled'}>
            <Example>{controls[example](size)}</Example>
            <div style={actions}>
              <output />
              <Button type="reset" variant="ghost">
                Reset
              </Button>
              <Button type="submit">Validate</Button>
            </div>
          </fieldset>
        </form>
      </div>
      <PreviewControls>
        <Choice label="Example" options={examples} value={example} change={choose} />
        <Choice label="Size" options={['sm', 'md', 'lg'] as const} value={size} change={resize} />
        <Choice label="State" options={['enabled', 'disabled'] as const} value={state} change={change} />
      </PreviewControls>
    </div>
  )
}
export function FieldGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Wrap each native control and its label in a Field. Use a fieldset with a legend for related choices. A
        shared name groups radios. The demo only checks validity locally.
      </p>
      <p>
        Keep the value in the browser with a name and an initial value, then read{' '}
        <code>new FormData(form)</code> on submit. For controlled forms, bind values, refs and handlers
        directly to the input. Field stores no state and adds no events.
      </p>
      <p>
        Set constraints such as <code>required</code>, <code>min</code> and <code>pattern</code> on the
        control. A <code>data-error</code> message appears after native validation or when your form library
        sets <code>aria-invalid="true"</code>. Clear custom validity with <code>setCustomValidity('')</code>{' '}
        when corrected.
      </p>
      <ApiReference component="field" />
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Use a visible label. Give hints and errors unique IDs and reference them with{' '}
        <code>aria-describedby</code>. Use <code>disabled</code> to exclude a control from submission or{' '}
        <code>readonly</code> to keep a text value in the form.
      </p>
    </>
  )
}
