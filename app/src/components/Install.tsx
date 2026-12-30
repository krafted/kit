import { Check, Copy, Terminal, ArrowRight } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { frameworks, type Framework } from '../lib/frameworks'
export function Code({ value, command }: { value: string; command?: boolean }) {
  return (
    <div className={command ? 'command' : 'snippet'}>
      <pre tabIndex={0}>
        <code>
          {command ? (
            <>
              <b>bunx</b>
              {value.slice(4, value.lastIndexOf('/') + 1)}
              <wbr />
              {value.slice(value.lastIndexOf('/') + 1)}
            </>
          ) : (
            value
          )}
        </code>
      </pre>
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
      {' '}
      <button onClick={copy} aria-label={status} title={status}>
        {status === 'Copied' ? <Check /> : <Copy />}
      </button>
      <span role="status">{status !== 'Copy code' && status}</span>
    </>
  )
}
export function Install({ docs }: { docs?: boolean }) {
  const origin = useRegistryOrigin()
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
          <Code command value={`bunx shadcn@latest add ${origin}/r/composer-${fw.id}.json`} />
          {docs ? (
            <p>
              Run in a {fw.name} project with a configured components.json. The registry copies the component,
              styles and keyboard helper into your components folder.
            </p>
          ) : (
            <Link to="/docs/composer">
              View documentation <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </section>
      {docs && (
        <>
          <h2>Usage in {fw.name}</h2>
          <Code value={fw.example} />
          <h2>Composition</h2>
          <p>{details[fw.id]}</p>
          <p>
            Provide <code>onStop</code> to switch the action to Stop. Enter still submits the form so you can
            queue a follow-up. Omit the addon for a single surface.
          </p>
        </>
      )}
    </>
  )
}
const details: Record<string, string> = {
  react:
    'Pass a queue as addon and toolbar controls as children. Supply native attributes in input and action. Replace the icon using action.children.',
  solid:
    'Use addon for the queue and children for toolbar controls. Pass native attributes in input and action, including action.children for a custom icon.',
  vue: 'Use the addon, default and icon slots for the queue, toolbar and action glyph. Bind native attributes through input and action. Use :on-stop for the stop callback.',
  lit: 'Pass Lit templates in addon, tools and action.icon. Set label on the form options, input and action. Use descriptionId for additional context. In a shadow root, include composer.css in the shadow styles.',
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

function useRegistryOrigin() {
  const [origin, setOrigin] = useState('https://agentkit-eta-one.vercel.app')
  useEffect(() => {
    if (location.hostname === 'agentkit.krafted.dev') setOrigin(location.origin)
  }, [])
  return origin
}
