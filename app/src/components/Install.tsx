import { Terminal, ArrowRight } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Link, useHydrated } from '@tanstack/react-router'
import { frameworks, type Framework } from '../lib/frameworks'

import { Manual } from './docs/Manual'
import { Code, TerminalCommand } from './docs/Code'
function useCommand(fw: Framework) {
  const canonical = 'https://kit.krafted.dev'
  // Keep copied install commands usable on the original domain during DNS migration.
  const legacy = 'https://agentkit.krafted.dev'
  const origin = useHydrated() && location.origin === legacy ? legacy : canonical
  return `bunx shadcn@latest add ${origin}/r/composer-${fw.id}.json`
}
export function Install() {
  const [fw, set] = useState<Framework>(frameworks[0])
  const command = useCommand(fw)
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
        <Code value={command} />
        <Link to="/docs/composer">
          View documentation <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}

export function Instructions({ fw = frameworks[0] }: { fw?: Framework }) {
  const command = useCommand(fw)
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
      {manual ? <Manual key={fw.id} fw={fw} /> : <TerminalCommand command={command} />}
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
export function Picker({ fw, set }: { fw: Framework; set: (fw: Framework) => void }) {
  return (
    <div className="frameworks" role="group" aria-label="Framework">
      {frameworks.map((f) => (
        <button key={f.id} aria-pressed={f === fw} onClick={() => set(f)}>
          <i style={{ '--icon': `url("${f.icon}")` } as CSSProperties} />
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
