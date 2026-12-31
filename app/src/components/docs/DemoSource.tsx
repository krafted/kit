import { useState, type ReactNode } from 'react'
import { Code } from './Code'
import type { Primitive } from '../../lib/primitives'

type File = { file: string; code: string; markup: string }
const demos = import.meta.glob<File>('../../../generated/demo-*.json', { import: 'default' })

export function DemoSource({ name, children }: { name: Primitive | 'composer'; children?: ReactNode }) {
  const [open, toggle] = useState(false)
  const [source, show] = useState<File>()
  const [error, fail] = useState(false)
  function expand() {
    toggle(!open)
    if (source || open) return
    fail(false)
    demos['../../../generated/demo-' + name + '.json']().then(show, () => fail(true))
  }
  return (
    <div className="demo-source">
      <button type="button" aria-expanded={open} onClick={expand}>
        {open ? 'Hide code' : 'View code'}
      </button>
      {open && (
        <div>
          <p>
            The docs use a shared React example to render the selected framework’s components. This excerpt
            includes the preview controls. See Usage for framework-specific syntax.
          </p>
          <Excerpt source={source} error={error} />
          {children}
        </div>
      )}
    </div>
  )
}

function Excerpt({ source, error }: { source?: File; error: boolean }) {
  if (!source) return <span role="status">{error ? 'Could not load the example.' : 'Loading…'}</span>
  return <Code filename={source.file} value={source.code} markup={source.markup} numbered />
}
