import { useState } from 'react'
import { useDemo } from '../../lib/useDemo'
import { Stage, ComposerControls, type Size } from '../Demo'
import { Choice } from './PreviewControls'
import { gallery } from './LightboxGuide'
import { Code } from './Code'
import type { Framework } from '../../lib/frameworks'

const sample = [{ id: 1, text: 'Run the tests before committing.' }]

const samples = [
  gallery[0],
  { name: 'Brief.md' },
  { name: 'Plan.pdf' },
  gallery[1],
  { name: 'theme.css' },
  { name: 'index.html' },
  gallery[2],
  { name: 'Map.tsx' },
  { name: 'Data.json' },
  { name: 'Logo.svg' },
  { name: 'build.sh' },
  { name: 'Notes.txt' },
  { name: 'archive.zip' },
]
function isSample(file: { name: string }) {
  return samples.some((sample) => sample === file)
}
export function Preview({ fw }: { fw: Framework }) {
  const d = useDemo(sample)
  const [size, select] = useState<Size>('default')
  const [glow, toggleGlow] = useState(true)
  const source = fw.example.replace('true', String(glow)).replace('default', size)
  function reset() {
    d.reset()
    toggleGlow(true)
    select('default')
  }
  return (
    <section aria-label="Composer preview" className="example">
      <Stage assist d={d} selected={size} glow={glow} />
      <div className="completion-hint">
        Focus the message field and press <kbd>Tab</kbd> to try a suggestion.
      </div>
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
      <Source value={source} name={fw.filename} />
    </section>
  )
}
function Source({ value, name }: { value: string; name: string }) {
  const [open, toggle] = useState(false)
  return (
    <div className="source" data-open={open}>
      <div id="example-code" inert={!open}>
        <Code filename={name} value={value} numbered />
      </div>
      <button aria-expanded={open} aria-controls="example-code" onClick={() => toggle(!open)}>
        {open ? 'Hide code' : 'View code'}
      </button>
    </div>
  )
}
