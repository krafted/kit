import { FrameworkPicker } from './docs/FrameworkPicker'
import { Tabs } from '@kit/react/tabs'
import { useTransition, Suspense, useState, type ReactNode } from 'react'
import { frameworks, type Framework } from '../lib/frameworks'

import { useFramework } from '../lib/preferences'
import { Manual } from './docs/Manual'
import { Code, TerminalCommand } from './docs/Code'
import { exampleFilename, installCommand, imports, usage } from '../lib/snippets'
export function Install() {
  const [fw] = useFramework()
  return (
    <section className="install" id="installation" aria-labelledby="install-title">
      <div className="install-heading">
        <h2 id="install-title">Install all components</h2>
        <FrameworkPicker />
      </div>
      <TerminalCommand filename="quick.sh" command={installCommand(fw, 'all')} />
    </section>
  )
}

export function Instructions({ fw = frameworks[0] }: { fw?: Framework }) {
  return (
    <>
      <Installation fw={fw} />
      <h2 id="usage">Usage</h2>
      <Code filename={exampleFilename('composer', fw)} value={imports(fw)} />
      <Code filename={exampleFilename('composer', fw)} value={usage(fw)} />
      <Composition fw={fw} />
    </>
  )
}
export function Installation({ fw, component = 'composer' }: { fw: Framework; component?: string }) {
  return (
    <>
      <FrameworkNote fw={fw} />
      <InstallTabs command={installCommand(fw, component)}>
        <Manual component={component} fw={fw} />
      </InstallTabs>
    </>
  )
}
function FrameworkNote({ fw }: { fw: Framework }) {
  return (
    <>
      {fw.id === 'lit' && (
        <p>
          Import the module once to register its custom elements. Use the tags directly in HTML or return an{' '}
          <code>html</code> template from a Lit component. Kit imports shared CSS at document scope. Use{' '}
          <code>createRenderRoot() {'{ return this }'}</code> in the parent to render in light DOM.
        </p>
      )}
      {fw.id === 'remix' && (
        <p>
          Use Remix 3 with <code>jsxImportSource</code> set to <code>remix/component</code>. On
          server-rendered pages, wrap the interactive example in a <code>clientEntry</code> boundary.
        </p>
      )}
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
function Composition({ fw }: { fw: Framework }) {
  if (fw.id === 'lit')
    return (
      <>
        <h2 id="composition">Composition</h2>
        <p>
          Place <code>&lt;chat-composer&gt;</code> on the page after importing the example. Add{' '}
          <code>kit-composer-addon</code> before <code>kit-composer-box</code> for a queue. Place tools before{' '}
          <code>kit-composer-action</code> in <code>kit-composer-toolbar</code>.
        </p>
        <p>
          Listen for the native <code>submit</code> event on <code>kit-composer</code>. Set{' '}
          <code>working</code> during a turn and listen for <code>stop</code>. Supply a child icon to replace
          the default action glyph.
        </p>
      </>
    )
  return (
    <>
      <h2 id="composition">Composition</h2>
      <h3>Message queue</h3>
      <p>
        Use <a href="/docs/queue">Queue</a> inside the addon to reorder messages and display attachments.
      </p>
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
        Pass <code>onStop</code> to <code>Composer.Root</code> during a turn. Clear it when the turn ends to
        restore the send button. Pass children to Composer.Action to replace the icon.
      </p>
    </>
  )
}
