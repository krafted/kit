import { useState } from 'react'
import { Settings2 } from 'lucide-react'
import { useDemo } from '../../lib/useDemo'
import { Stage, VariantPicker, type Variant } from '../Demo'
import { Code, Picker } from '../Install'
import type { Framework } from '../../lib/frameworks'

const sample = [{ id: 1, text: 'Run the tests before committing.' }]

export function Preview({ fw, set }: { fw: Framework; set: (fw: Framework) => void }) {
  const d = useDemo(sample)
  const [variant, select] = useState<Variant>('default')
  const [color, tint] = useState('#629fff')
  const source = fw.example.replace('#629fff', color).replace('default', variant)
  function reset() {
    d.reset()
    tint('#629fff')
    select('default')
  }
  return (
    <>
      <div className="preview-options">
        <Picker fw={fw} set={set} />
        <button aria-label="Preview settings" title="Preview settings" popoverTarget="settings">
          <Settings2 size={17} />
        </button>
        <div id="settings" popover="auto">
          <VariantPicker value={variant} select={select} reset={reset} />
          <label>
            Glow color <input type="color" value={color} onChange={(e) => tint(e.target.value)} />
          </label>
        </div>
      </div>
      <section aria-label="Interactive Composer" className="example">
        <Stage d={d} selected={variant} glowColor={color} />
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
