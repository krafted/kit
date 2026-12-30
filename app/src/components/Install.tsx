import { Tabs } from '@kit/react/tabs'
import { Terminal, ArrowRight } from 'lucide-react'
import { useTransition, Suspense, useState, type ReactNode, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { frameworks, type Framework } from '../lib/frameworks'

import { useFramework, usePackageManager } from '../lib/preferences'
import { Manual } from './docs/Manual'
import { Code, TerminalCommand } from './docs/Code'
import { installCommand, imports, usage } from '../lib/snippets'
export function Install() {
  const [fw, set] = useFramework()
  const [manager] = usePackageManager()
  const command = installCommand(fw).replace('bunx', manager.runner)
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
  return (
    <>
      <Installation fw={fw} />
      <h2 id="usage">Usage</h2>
      <Code filename={fw.filename} value={imports(fw)} />
      <Code filename={fw.filename} value={usage(fw)} />
      <Composition fw={fw} />
    </>
  )
}
export function Installation({ fw, component = 'composer' }: { fw: Framework; component?: string }) {
  return (
    <InstallTabs command={installCommand(fw, component)}>
      <Manual component={component} fw={fw} />
    </InstallTabs>
  )
}
export function InstallTabs({ command, children }: { command: string; children: ReactNode }) {
  const [method, choose] = useState('command')
  const [pending, startTransition] = useTransition()
  return (
    <>
      <h2 id="installation">Installation</h2>
      <Suspense fallback={null}>
        <Tabs.Root
          aria-busy={pending}
          className="install-tabs"
          variant="underline"
          value={method}
          onValueChange={(value) => startTransition(() => choose(value))}
        >
          <Tabs.List className="docs-tab-list" aria-label="Installation method">
            <Tabs.Trigger value="command" aria-selected={method === 'command'}>
              Command
            </Tabs.Trigger>
            <Tabs.Trigger value="manual" aria-selected={method === 'manual'}>
              Manual
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="command" hidden={method !== 'command'}>
            {method === 'command' && <TerminalCommand command={command} />}
          </Tabs.Content>
          <Tabs.Content value="manual" hidden={method !== 'manual'}>
            {method === 'manual' && children}
          </Tabs.Content>
        </Tabs.Root>
      </Suspense>
    </>
  )
}
function Picker({ fw, set }: { fw: Framework; set: (id: string) => void }) {
  return (
    <Tabs.Root className="frameworks" value={fw.id} onValueChange={set}>
      <Tabs.List aria-label="Framework">
        {frameworks.map((f) => (
          <Tabs.Item key={f.id}>
            <i aria-hidden style={{ '--icon': `url("${f.icon}")` } as CSSProperties} />
            <Tabs.Trigger value={f.id} aria-selected={fw.id === f.id}>
              {f.name}
            </Tabs.Trigger>
          </Tabs.Item>
        ))}
      </Tabs.List>
    </Tabs.Root>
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
