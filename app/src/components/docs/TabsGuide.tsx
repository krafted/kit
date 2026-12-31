import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Hint } from '../Hint'
import { useHydrated, useSearch, useNavigate } from '@tanstack/react-router'
import { routingExample, orderExample } from '../../lib/tabs-routing'
import { Code } from './Code'
import { useRef, useState } from 'react'
import { Tabs } from '@kit/react/tabs'
import { Button } from '@kit/react/button'
import { Truncate } from '@kit/react/truncate'
import {
  Folder,
  GitPullRequest,
  GitMerge,
  GitPullRequestDraft,
  FileText,
  Plus,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Choice, PreviewControls } from './PreviewControls'
import './tabs.css'
type Row = { icon: LucideIcon; label: string; detail?: string }
type Entry = { name: string; icon: LucideIcon; rows: Row[] }
const workspace: Entry[] = [
  {
    name: 'Files',
    icon: Folder,
    rows: [
      { icon: Folder, label: 'components', detail: '17 items' },
      { icon: Folder, label: 'lib', detail: '8 items' },
      { icon: FileText, label: 'README.md', detail: '3 KB' },
    ],
  },
  {
    name: 'Pull requests',
    icon: GitPullRequest,
    rows: [
      { icon: GitPullRequest, label: 'Add keyboard shortcuts', detail: '#128' },
      { icon: GitPullRequestDraft, label: 'Update the release notes', detail: '#127' },
      { icon: GitMerge, label: 'Fix focus in menus', detail: '#126' },
    ],
  },
  ...[
    'Getting started with the workspace',
    'Contributing',
    'Changelog',
    'Roadmap',
    'Deployment checklist',
    'Release notes',
    'License',
  ].map((name) => ({
    name,
    icon: FileText,
    rows: [{ icon: FileText, label: name + '.md', detail: 'Yesterday' }],
  })),
]

function workspaceTab({ entry, close }: { entry: Entry; close: () => void }) {
  return (
    <Tabs.Item key={entry.name}>
      <entry.icon aria-hidden />
      <Tabs.Trigger value={entry.name}>{entry.name}</Tabs.Trigger>
      {entry !== workspace[0] && (
        <Tabs.Close aria-label={'Close “' + entry.name + '”'} onClick={close}>
          <X aria-hidden />
        </Tabs.Close>
      )}
      <Tabs.Preview>
        <strong>{entry.name}</strong>
        <div>{entry.rows[0].label}</div>
      </Tabs.Preview>
    </Tabs.Item>
  )
}
function useWorkspace() {
  const [count, size] = useState<'few' | 'many'>('few')
  const [tabs, set] = useState(workspace.slice(0, 2))
  const [value, select] = useState('Pull requests')
  const id = useRef(0)
  function reset(next: typeof count) {
    size(next)
    set(next === 'few' ? workspace.slice(0, 2) : workspace)
    select('Pull requests')
  }
  function add() {
    const name = 'Untitled ' + ++id.current
    set([...tabs, { name, icon: FileText, rows: [{ icon: FileText, label: 'Start writing…' }] }])
    select(name)
  }
  function close(entry: Entry) {
    const remaining = tabs.filter((t) => t !== entry)
    if (entry.name === value) select(remaining[Math.min(tabs.indexOf(entry), remaining.length - 1)].name)
    set(remaining)
  }
  return { tabs, value, count, reset, select, add, close }
}
export function TabsPreview() {
  const { tabs, value, count, reset, select, add, close } = useWorkspace()
  const [orientation, orient] = useState<'horizontal' | 'vertical'>('horizontal')
  const [variant, style] = useState<'default' | 'underline'>('default')
  const [reorder, setReorder] = useState<'on' | 'off'>('on')
  const [mode, scroll] = useState<'buttons' | 'hover'>('buttons')
  return (
    <div className="workspace-demo">
      <Example>
        <Tabs.Root
          variant={variant}
          orientation={orientation}
          scrollMode={mode}
          reorderable={reorder === 'on'}
          value={value}
          onValueChange={select}
        >
          <Tabs.Bar>
            <Tabs.List aria-label="Workspace">
              {tabs.map((t) => workspaceTab({ entry: t, close: () => close(t) }))}
            </Tabs.List>
            <NewTab add={add} />
          </Tabs.Bar>
          {tabs.map((t) => (
            <Tabs.Content key={t.name} value={t.name} hidden={value !== t.name}>
              <WorkspaceRows rows={t.rows} />
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </Example>
      <PreviewControls>
        <Choice label="Tabs" options={['few', 'many'] as const} value={count} change={reset} />
        <Choice
          label="Layout"
          options={['horizontal', 'vertical'] as const}
          value={orientation}
          change={orient}
        />
        <Choice label="Scroll" options={['buttons', 'hover'] as const} value={mode} change={scroll} />
        <Choice label="Style" options={['default', 'underline'] as const} value={variant} change={style} />
        <Choice label="Reorderable" options={['on', 'off'] as const} value={reorder} change={setReorder} />
      </PreviewControls>
    </div>
  )
}
function WorkspaceRows({ rows }: { rows: Row[] }) {
  return rows.map((row) => (
    <div className="workspace-row" key={row.label}>
      <row.icon aria-hidden size={16} />
      <Example>
        <Truncate>{row.label}</Truncate>
      </Example>
      {row.detail && <span className="row-detail">{row.detail}</span>}
    </div>
  ))
}
function Reviews() {
  const search = useSearch({ from: '/docs/tabs' })
  const tab = useHydrated() ? (search.tab ?? 'pulls') : 'pulls'
  const navigate = useNavigate({ from: '/docs/tabs' })
  function select(value: string) {
    void navigate({
      search: (prev) => ({ ...prev, tab: value === 'pulls' ? undefined : value }),
      hash: true,
      hashScrollIntoView: false,
      resetScroll: false,
    })
  }
  return (
    <div className="review-tabs">
      <Example>
        <Tabs.Root variant="underline" value={tab} onValueChange={select}>
          <Tabs.Bar>
            <Tabs.List aria-label="Pull requests">
              <Tabs.Item>
                <Tabs.Trigger value="pulls" aria-selected={tab === 'pulls'}>
                  My PRs
                </Tabs.Trigger>
                <Tabs.Badge>17</Tabs.Badge>
              </Tabs.Item>
              <Tabs.Item>
                <Tabs.Trigger value="reviews" aria-selected={tab === 'reviews'}>
                  My reviews
                </Tabs.Trigger>
                <Tabs.Badge>5</Tabs.Badge>
              </Tabs.Item>
            </Tabs.List>
          </Tabs.Bar>
          <Tabs.Content value="pulls" hidden={tab !== 'pulls'}>
            <GitPullRequest size={16} aria-hidden />
            Add keyboard shortcuts
          </Tabs.Content>
          <Tabs.Content value="reviews" hidden={tab !== 'reviews'}>
            <GitPullRequest size={16} aria-hidden />
            Update the release notes
          </Tabs.Content>
        </Tabs.Root>
      </Example>
    </div>
  )
}
export function TabsGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Pair each <code>Tabs.Trigger</code> with a <code>Tabs.Content</code> using the same unique value.
        Labels use Truncate automatically. For an icon, close button or hover card, group them with the
        trigger inside <code>Tabs.Item</code>. Place an SVG before the trigger and <code>Tabs.Close</code> or{' '}
        <code>Tabs.Preview</code> after it.
      </p>
      <p>
        Wrap the list and a new-tab button in <code>Tabs.Bar</code> to keep the button visible while the list
        scrolls. On touch, slide in from outside the tab list to preview a tab, then lift to dismiss. Your app
        owns the open tabs and handles close clicks.
      </p>
      <h3>Underline</h3>
      <p>
        Set <code>variant="underline"</code> on the root to move a line between tabs. Horizontal labels sit
        flush with the list edges. The rounded highlight follows hover and keyboard focus while the line marks
        the selected tab. Add <code>Tabs.Badge</code> after the trigger for a count that stays visible when
        the label scrolls. An optional leading SVG goes before the trigger. The line follows the side of a
        vertical list and moves instantly when reduced motion is enabled.
      </p>
      <Reordering />
      <Routing />
      <ApiReference component="tabs" />
      <p>
        Set <code>defaultValue</code> on the root for initial selection, or control it with <code>value</code>{' '}
        and <code>onValueChange</code> (<code>@value-change</code> in Vue and Lit, with the value in{' '}
        <code>event.detail</code> in Lit). The first enabled tab is the default.
      </p>
      <p>
        Set <code>orientation</code> to horizontal or vertical. Switch <code>scrollMode</code> from buttons to
        hover to scroll faster as the pointer approaches an edge. Set <code>--tabs-width</code> for the
        maximum label area and <code>--tabs-height</code> for the vertical list height.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Name the list and each close button. Use the arrow keys along the list to switch tabs, or Home and End
        to jump to either end. Disabled tabs are skipped. Delete activates the focused tab’s close button.
        Previews open on hover or keyboard focus and crossfade as you move between tabs. Press Escape to
        dismiss. Keep preview content noninteractive.
      </p>
    </>
  )
}

function Reordering() {
  return (
    <>
      <h3>Reordering tabs</h3>
      <p>
        Set <code>reorderable</code> on the root. Try dragging a tab in the workspace above, or hold it
        briefly on touch before moving. Drag toward either edge to scroll faster. A quick swipe scrolls
        without moving a tab. With keyboard focus on a tab, press Alt + Shift and an arrow along the list.
      </p>
      <p>
        Use <code>defaultOrder</code> for an initial array of tab values. To own the order, pass{' '}
        <code>order</code> and update it from <code>onOrderChange</code>. Vue emits <code>@order-change</code>
        . In Lit, bind <code>.order</code> and read <code>event.detail</code> from <code>order-change</code>.
        Missing tabs are ignored and new ones appear at the end. Selection stays independent.
      </p>
      <p>
        Kit never writes to storage. Save the array in your app’s settings, a URL or local storage. Use stable
        values so the order survives label changes.
      </p>
      <details>
        <summary>Remember tab order in local storage with React</summary>
        <Code filename="WorkspaceTabs.tsx" value={orderExample} />
      </details>
    </>
  )
}
function Routing() {
  return (
    <>
      <h2 id="routing">Routing</h2>
      <p>
        The workspace preview keeps its selection in local state. Here, the URL controls the active tab.
        Select <strong>My reviews</strong> to add <code>?tab=reviews</code>, then reload or use Back and
        Forward.
      </p>
      <Reviews />
      <p>
        Read <code>value</code> from your router and update the URL in <code>onValueChange</code>. This React
        example uses TanStack Router. Replace <code>/docs/tabs</code> with your route and register{' '}
        <code>validateSearch</code> on it. To keep the selection local, pass a state variable and its setter
        instead.
      </p>
      <details>
        <summary>TanStack Router example</summary>
        <Code filename="ReviewTabs.tsx" value={routingExample} />
      </details>
    </>
  )
}

function NewTab({ add }: { add: () => void }) {
  return (
    <Hint label="New tab">
      <Button variant="ghost" shape="square" size="sm" aria-label="New tab" onClick={add}>
        <Plus size={17} aria-hidden />
      </Button>
    </Hint>
  )
}
