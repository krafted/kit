import type { Variant } from './Demo'
import { Check, Copy, Terminal, ArrowRight, FileCode2 } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { frameworks, type Framework } from '../lib/frameworks'

import { ReadableCode } from './ReadableCode'
function Code({ value, filename }: { value: string; filename?: string }) {
  return (
    <div className={filename ? 'snippet' : 'command'}>
      {filename ? (
        <>
          <FileLabel filename={filename} />
          <ReadableCode key={value} name={filename} contents={value} />
        </>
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
function command(fw: Framework) {
  return `bunx shadcn@latest add https://agentkit.krafted.dev/r/composer-${fw.id}.json`
}
export function Install() {
  const [fw, set] = useState<Framework>(frameworks[0])
  return (
    <section className="panel install">
      <div className="panelhead">
        <strong>
          <Terminal size={18} />
          Quick install
        </strong>
      </div>
      <div className="controls">
        <Picker fw={fw} set={set} />
        <Code value={command(fw)} />
        <Link to="/docs/composer">
          View documentation <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}

export function Instructions({ glowColor, variant }: Settings) {
  const [fw, set] = useState<Framework>(frameworks[0])
  return (
    <>
      <h2 id="installation">Installation</h2>
      <Picker fw={fw} set={set} />
      <Code filename="install.sh" value={command(fw)} />
      <p className="hint">
        Run this in a {fw.name} project with a configured <code>components.json</code>.
      </p>
      <h2 id="usage">Usage</h2>
      <Code filename={fw.filename} value={example(fw, glowColor, variant)} />
      <Composition fw={fw} />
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

function Composition({ fw }: { fw: Framework }) {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <h3>Message queue</h3>
      <p>
        Place <code>Composer.Addon</code> before <code>Composer.Box</code>. The outer shell expands from the
        bottom when messages appear and collapses when the queue is empty.
      </p>
      <h3>Toolbar and actions</h3>
      <p>
        Place tools before <code>Composer.Action</code> inside <code>Composer.Toolbar</code>. Set{' '}
        <code>type="button"</code> on tools to prevent accidental submissions.
      </p>
      <p>
        Pass <code>onStop</code> to <code>{fw.id === 'lit' ? 'Composer.Action' : 'Composer.Root'}</code>{' '}
        during a turn. Clear it when the turn ends to restore the send button.{' '}
        {fw.id === 'lit'
          ? 'Pass a template as the second argument to replace the icon. Include composer.css in shadow styles when using a shadow root.'
          : 'Pass children to Composer.Action to replace the icon.'}
      </p>
    </>
  )
}

function example(fw: Framework, glowColor = '#629fff', variant = 'default') {
  return fw.example.replace('#629fff', glowColor).replace('default', variant)
}
function FileLabel({ filename }: { filename: string }) {
  return (
    <div className="file-label">
      {filename === 'install.sh' ? (
        <>
          <Terminal size={15} />
          Terminal
        </>
      ) : (
        <>
          <FileCode2 size={15} />
          {filename}
        </>
      )}
    </div>
  )
}
