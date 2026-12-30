import type { Variant } from './Demo'
import { Check, Copy, Terminal, ArrowRight } from 'lucide-react'
import { lazy, Suspense, useState, type CSSProperties } from 'react'
import { Link, ClientOnly } from '@tanstack/react-router'
import { frameworks, type Framework } from '../lib/frameworks'

const Highlight = lazy(() => import('./Highlight'))
function Code({ value, filename }: { value: string; filename?: string }) {
  const fallback = (
    <pre tabIndex={0}>
      <code>{value}</code>
    </pre>
  )
  return (
    <div className={filename ? 'snippet' : 'command'}>
      {filename ? (
        <ClientOnly fallback={fallback}>
          <Suspense fallback={fallback}>
            <Highlight name={filename} contents={value} />
          </Suspense>
        </ClientOnly>
      ) : (
        <pre tabIndex={0}>
          <code>
            <b>bunx</b>
            {value.slice(4, value.lastIndexOf('/') + 1)}
            <wbr />
            {value.slice(value.lastIndexOf('/') + 1)}
          </code>
        </pre>
      )}
      <CopyButton value={value} />
    </div>
  )
}
function CopyButton({ value }: { value: string }) {
  const [status, set] = useState('Copy code')
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      set('Copied')
    } catch {
      set('Select and copy manually')
    }
    setTimeout(() => set('Copy code'), 2200)
  }
  return (
    <>
      <button onClick={copy} aria-label={status} title={status}>
        {status === 'Copied' ? <Check /> : <Copy />}
      </button>
      <span role="status">{status !== 'Copy code' && status}</span>
    </>
  )
}
type Settings = { glowColor?: string; variant?: Variant }
export function Install({ docs, glowColor, variant }: Settings & { docs?: boolean }) {
  const [fw, set] = useState<Framework>(frameworks[0])
  return (
    <>
      <section className="panel install">
        <div className="panelhead">
          <strong>
            <Terminal size={18} />
            Quick install
          </strong>
        </div>
        <div className="controls">
          <Picker fw={fw} set={set} />
          <Code
            filename={docs ? 'install.sh' : undefined}
            value={`bunx shadcn@latest add https://agentkit.krafted.dev/r/composer-${fw.id}.json`}
          />
          <InstallLink docs={docs} name={fw.name} />
        </div>
      </section>
      {docs && <Usage fw={fw} glowColor={glowColor} variant={variant} />}
    </>
  )
}
function Picker({ fw, set }: { fw: Framework; set: (fw: Framework) => void }) {
  return (
    <div className="frameworks" role="group" aria-label="Framework">
      {frameworks.map((f) => (
        <button key={f.id} aria-pressed={f === fw} onClick={() => set(f)}>
          <i style={{ '--icon': `url("${f.icon}")`, '--color': f.color } as CSSProperties} />
          {f.name}
        </button>
      ))}
    </div>
  )
}

function InstallLink({ docs, name }: { docs?: boolean; name: string }) {
  return docs ? (
    <p>
      Run in a {name} project with a configured components.json. The registry copies the component, styles and
      keyboard and layout helpers into your components folder.
    </p>
  ) : (
    <Link to="/docs/composer">
      View documentation <ArrowRight size={16} />
    </Link>
  )
}
function Usage({ fw, glowColor, variant }: Settings & { fw: Framework }) {
  return (
    <>
      <h2>Usage in {fw.name}</h2>
      <Code filename={fw.filename} value={example(fw, glowColor, variant)} />
      <h2>Composition</h2>
      <p>
        Put <code>Composer.Addon</code> before <code>Composer.Box</code> for a queue. Place tools before{' '}
        <code>Composer.Action</code> in the toolbar. The shell scales up from the bottom when content appears
        and collapses when the slot clears.
      </p>
      <p>
        {fw.id === 'lit'
          ? 'Pass onStop to Composer.Action while working. Supply a Lit template as its second argument to replace the icon. Include composer.css in shadow styles when rendering in a shadow root.'
          : 'Pass onStop to Composer.Root while working. Composer.Action reads the current turn from context. Give it children to replace the icon.'}
      </p>
      <p>
        Clear the callback when the turn ends. Enter still submits the form during a turn so you can queue a
        follow-up. Omit the addon for a single surface.
      </p>
    </>
  )
}

function example(fw: Framework, glowColor = '#629fff', variant = 'default') {
  return fw.example.replace('#629fff', glowColor).replace('default', variant)
}
