import { exampleFilename } from '../../lib/snippets'
import { FilterPreview, FilterGuide } from './FilterGuide'
import filterSource from '@kit/core/filter-and-sort?raw'
import { PreviewControls, Choice } from './PreviewControls'
import { useState } from 'react'
import { Button } from '@kit/react/button'
import { confirmAction } from '@kit/core/confirm-action'
import confirmSource from '@kit/core/confirm-action?raw'
import feedbackSource from '@kit/core/action-feedback?raw'
import { Check, Copy, Loader, RotateCcw, Trash2 } from 'lucide-react'
import { titles, samples, utilityCommand, type Utility } from '../../lib/utilities'
import { useFeedback } from '../../lib/useFeedback'
import { Library, Contents, Title, Pagination } from './Navigation'
import { Code } from './Code'
import { InstallTabs } from '../Install'
import './primitives.css'

const docs = {
  'filter-and-sort': {
    source: filterSource,
    preview: FilterPreview,
    guide: FilterGuide,
    description: 'Find fuzzy matches, rank them by relevance and keep the matched characters for display.',
  },
  'confirm-action': {
    source: confirmSource,
    preview: ConfirmPreview,
    guide: ConfirmGuide,
    description: 'Require a second click or a sustained press before running an action.',
  },
  'action-feedback': {
    source: feedbackSource,
    preview: FeedbackPreview,
    guide: FeedbackGuide,
    description: 'Change a label and icon while an action runs, then show its result briefly.',
  },
}
export function UtilityPage({ name }: { name: Utility }) {
  const { source, preview: Preview, guide: Guide, description } = docs[name]
  const title = titles[name]
  return (
    <main className="wrap docs">
      <Library />
      <article>
        <Title name={title} />
        <p className="lead">{description}</p>
        <Preview />
        <InstallTabs command={utilityCommand(name)}>
          {name === 'filter-and-sort' ? (
            <p>
              Install <code>fuzzysort</code> with your package manager, then copy this file to{' '}
              <code>lib/filter-and-sort.ts</code>.
            </p>
          ) : (
            <p>
              Copy this file to <code>lib/{name}.ts</code>. It works without a framework or additional
              packages.
            </p>
          )}
          <Code filename={name + '.ts'} value={source} numbered />
        </InstallTabs>
        <h2 id="usage">Usage</h2>
        <Code filename={exampleFilename(name)} value={samples[name]} />
        <Guide />
        <Pagination name={title} />
      </article>
      <Contents name={title} />
    </main>
  )
}
function arm(button: HTMLButtonElement | null) {
  if (button) return confirmAction(button, { confirmText: 'Confirm delete' })
}
function hold(button: HTMLButtonElement | null) {
  if (button) return confirmAction(button, { mode: 'hold' })
}

function result(count: number) {
  return count ? 'Confirmed ' + count + ' ×' : 'Try it here. Nothing will be deleted.'
}
export function ConfirmPreview() {
  const [mode, choose] = useState('double click')
  const holding = mode === 'hold'
  const [count, set] = useState(0)
  return (
    <>
      <div className="primitive-demo confirm-demo">
        <Button
          key={String(holding)}
          ref={holding ? hold : arm}
          variant="secondary"
          aria-live="polite"
          onClick={() => set((n) => n + 1)}
        >
          <Trash2 size={16} aria-hidden />
          {holding ? 'Hold to delete' : 'Delete draft'}
        </Button>
        <span role="status">{result(count)}</span>
        <PreviewControls>
          <Choice label="Method" options={['double click', 'hold']} value={mode} change={choose} />
        </PreviewControls>
      </div>
    </>
  )
}
const states = {
  idle: { icon: Copy, text: 'Copy' },
  pending: { icon: Loader, text: 'Copying…' },
  success: { icon: Check, text: 'Copied' },
  error: { icon: RotateCcw, text: 'Try again' },
}
export function FeedbackPreview() {
  const { state, run } = useFeedback()
  const { icon: Icon, text } = states[state]
  const value = 'Hello from Kit'
  return (
    <div className="primitive-demo feedback-demo">
      <code>{value}</code>
      <Button
        variant="outline"
        aria-live="polite"
        aria-busy={state === 'pending'}
        onClick={() => run(() => navigator.clipboard.writeText(value))}
      >
        <Icon size={16} aria-hidden />
        {text}
      </Button>
    </div>
  )
}
function ConfirmGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Attach the utility to a button or menu item. Keep your existing click handler. For complex labels,
        wrap the text in a span with <code>data-confirm-label</code>. Icons stay in place.
      </p>
      <h2 id="api-reference">API reference</h2>
      <p>
        <code>confirmAction(button, options)</code> returns a cleanup function. Call it when removing the
        control.
      </p>
      <p>
        The default <code>double-click</code> mode shows <code>confirmText</code> (default “Confirm”) for{' '}
        <code>timeout</code> milliseconds (3000 by default). The second click runs the action.
      </p>
      <p>
        Set <code>mode</code> to <code>hold</code> to fill the button during a press. The action fires once
        after <code>duration</code> milliseconds (800 by default). Release early or move outside to cancel.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Use Enter or Space twice, or hold either key in hold mode. Escape and focus loss cancel confirmation.
        Click-only assistive input can confirm in two steps. Give the control a clear action label and use a
        polite live region for state changes.
      </p>
    </>
  )
}
function FeedbackGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Use the same state for both the label and icon. The example uses a button with a{' '}
        <code>data-label</code> span and an icon wrapper for each <code>data-icon</code> state. Start with
        only the idle icon visible.
      </p>
      <h2 id="api-reference">API reference</h2>
      <p>
        <code>actionFeedback(change, options)</code> reports <code>idle</code>, <code>pending</code>,{' '}
        <code>success</code> and <code>error</code>. Pass the operation to <code>run</code> and return its
        promise. Further calls are ignored while pending.
      </p>
      <p>
        Use <code>duration</code> to change the 1800ms reset delay and <code>onError</code> to handle
        failures. <code>reset()</code> returns to idle. <code>dispose()</code> clears the timer and ignores
        late results on unmount.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Announce the updated label with <code>aria-live="polite"</code>. Hide decorative icons from screen
        readers and keep the control focused while the label changes.
      </p>
    </>
  )
}
