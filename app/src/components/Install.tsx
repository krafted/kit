import { Check, Copy, Terminal, ArrowRight } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { frameworks, type Framework } from '../lib/frameworks'

import { ReadableCode } from './ReadableCode'
export function Code({
  value,
  filename,
  numbered,
}: {
  value: string
  filename?: string
  numbered?: boolean
}) {
  return (
    <div data-source={value} className={filename ? 'snippet' : 'command'}>
      {filename ? (
        <ReadableCode key={value} name={filename} contents={value} numbered={numbered} />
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

export function Instructions({ fw = frameworks[0] }: { fw?: Framework }) {
  const [manual, choose] = useState(false)
  const imports = fw.example
    .split('\n')
    .filter((line) => line.startsWith('import '))
    .join('\n')
  return (
    <>
      <h2 id="installation">Installation</h2>
      <div className="methods" role="group" aria-label="Installation method">
        <button aria-pressed={!manual} onClick={() => choose(false)}>
          Command
        </button>
        <button aria-pressed={manual} onClick={() => choose(true)}>
          Manual
        </button>
      </div>
      {manual ? <Manual fw={fw} /> : <Command fw={fw} />}
      <h2 id="usage">Usage</h2>
      <Code filename={fw.filename} value={imports} />
      <Code filename={fw.filename} value={usage(fw)} />
      <Composition fw={fw} />
    </>
  )
}
function usage(fw: Framework) {
  if (fw.id === 'lit')
    return 'Composer.Root({ onSubmit },\n  Composer.Box(\n    Composer.Input({ label: "Prompt" }),\n    Composer.Toolbar(Composer.Action({}))\n  )\n)'
  const submit = fw.id === 'vue' ? '@submit.prevent="send"' : 'onSubmit={send}'
  return `<Composer.Root ${submit}>
  <Composer.Box>
    <Composer.Input aria-label="Prompt" />
    <Composer.Toolbar>
      <Composer.Action />
    </Composer.Toolbar>
  </Composer.Box>
</Composer.Root>`
}
const runners = { pnpm: 'pnpm dlx', npm: 'npx', yarn: 'yarn dlx', bun: 'bunx' }
function Command({ fw }: { fw: Framework }) {
  const [runner, set] = useState('pnpm dlx')
  return (
    <div className="terminal">
      <div role="group" aria-label="Package manager">
        <Terminal size={16} />
        {Object.entries(runners).map(([key, value]) => (
          <button key={key} aria-pressed={runner === value} onClick={() => set(value)}>
            {key}
          </button>
        ))}
      </div>
      <Code filename="install.sh" value={command(fw).replace('bunx', runner)} />
    </div>
  )
}
function Manual({ fw }: { fw: Framework }) {
  return (
    <ol>
      <li>
        Open the <a href={'/r/composer-' + fw.id + '.json'}>{fw.name} registry item</a> and install the
        packages listed in <code>dependencies</code>.
      </li>
      <li>
        Copy the contents of each file into its target path. Replace <code>@components</code> with your
        components directory.
      </li>
      <li>Adjust the import below to match your project.</li>
    </ol>
  )
}
export function Picker({ fw, set }: { fw: Framework; set: (fw: Framework) => void }) {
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
