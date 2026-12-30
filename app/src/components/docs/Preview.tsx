import { useState } from 'react'
import { useDemo } from '../../lib/useDemo'
import { Stage, ComposerControls, type Variant } from '../Demo'
import { Picker } from '../Install'
import { Code } from './Code'
import type { Framework } from '../../lib/frameworks'

const sample = [{ id: 1, text: 'Run the tests before committing.' }]

export function Preview({ fw, set }: { fw: Framework; set: (fw: Framework) => void }) {
  const d = useDemo(sample)
  const [variant, select] = useState<Variant>('default')
  const [glow, toggleGlow] = useState(true)
  const source = fw.example.replace('true', String(glow)).replace('default', variant)
  function reset() {
    d.reset()
    toggleGlow(true)
    select('default')
  }
  return (
    <>
      <div className="preview-options">
        <Picker fw={fw} set={set} />
      </div>
      <section aria-label="Interactive Composer" className="example">
        <Stage d={d} selected={variant} glow={glow} />
        <ComposerControls value={variant} select={select} glow={glow} toggle={toggleGlow} reset={reset} />
        <Source value={source} name={fw.filename} />
      </section>
    </>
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
        {open ? 'Hide Code' : 'View Code'}
      </button>
    </div>
  )
}
