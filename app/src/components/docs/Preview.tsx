import { useState } from 'react'
import { useDemo } from '../../lib/useDemo'
import { Stage, ComposerControls, type Size } from '../Demo'
import { Choice } from './PreviewControls'
import { gallery } from './LightboxGuide'
import { DemoSource } from './DemoSource'

const sample = [{ id: 1, text: 'Run the tests before committing.' }]

const samples = gallery.slice(0, 2)
function isSample(file: { name: string }) {
  return samples.some((sample) => sample === file)
}
export function Preview() {
  const d = useDemo(sample)
  const [size, select] = useState<Size>('default')
  const [glow, toggleGlow] = useState(true)
  function reset() {
    d.reset()
    toggleGlow(true)
    select('default')
  }
  return (
    <section aria-label="Composer preview" className="example">
      <DemoSource name="composer">
        <Stage assist d={d} selected={size} glow={glow} />
        <div className="completion-hint">Press Tab in the message field to accept the suggestion.</div>
        <ComposerControls value={size} select={select} glow={glow} toggle={toggleGlow} reset={reset}>
          <Choice
            label="Attachments"
            options={['off', 'on'] as const}
            value={d.files.some(isSample) ? 'on' : 'off'}
            change={(v) =>
              d.attach(v === 'on' ? [...samples, ...d.files] : d.files.filter((file) => !isSample(file)))
            }
          />
        </ComposerControls>
      </DemoSource>
    </section>
  )
}
