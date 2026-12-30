import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Demo, type Variant } from '../components/Demo'
import { Instructions } from '../components/Install'
import { Library, Contents } from '../components/docs/Navigation'
import { Reference } from '../components/docs/Reference'
export const Route = createFileRoute('/docs/composer')({
  component: Docs,
  head: () => ({ meta: [{ title: 'Composer — AgentKit' }] }),
})
function Docs() {
  const [variant, setVariant] = useState<Variant>('default')
  const [color, setColor] = useState('#629fff')
  return (
    <main className="wrap docs">
      <Library />
      <article>
        <nav aria-label="Breadcrumb" className="crumb">
          <Link to="/">Components</Link>
          <ChevronRight size={14} />
          <span aria-current="page">Composer</span>
        </nav>
        <h1 id="preview">Composer</h1>
        <p className="lead">
          A message input for AI chat with a toolbar, a stop button and an optional queue.
        </p>
        <Demo glowColor={color} variant={variant} onVariant={setVariant} onReset={() => setColor('#629fff')}>
          <label className="tint" title={'Glow color ' + color}>
            <input
              aria-label="Glow color"
              type="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
            />
            <span style={{ backgroundColor: color }} />
          </label>
        </Demo>
        <Instructions glowColor={color} variant={variant} />
        <Reference />
      </article>
      <Contents />
    </main>
  )
}
