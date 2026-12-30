import { SegmentedControl } from '@kit/react/segmented-control'
import { Tabs } from '@kit/react/tabs'
import { Terminal, ArrowRight } from 'lucide-react'
import { useTransition, Suspense, useState, type ReactNode } from 'react'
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
    <>
      {fw.id === 'remix' && (
        <p>
          Use Remix 3 with <code>jsxImportSource</code> set to <code>remix/component</code>. On
          server-rendered pages, wrap the interactive example in a <code>clientEntry</code> boundary.
        </p>
      )}
      <InstallTabs command={installCommand(fw, component)}>
        <Manual component={component} fw={fw} />
      </InstallTabs>
    </>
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
    <SegmentedControl.Root className="frameworks" aria-label="Framework" value={fw.id} onValueChange={set}>
      {frameworks.map((f) => (
        <SegmentedControl.Item key={f.id} value={f.id} aria-checked={fw.id === f.id}>
          <img src={f.icon} width={15} height={15} alt="" />
          {f.name}
        </SegmentedControl.Item>
      ))}
    </SegmentedControl.Root>
  )
}

function Composition({ fw }: { fw: Framework }) {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <h3>Message queue</h3>
      <p>
        Place <code>Composer.Addon</code> before <code>Composer.Box</code>. The outer shell expands from the
        bottom when messages appear and collapses when the queue is empty. Only the input box uses Glass.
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
