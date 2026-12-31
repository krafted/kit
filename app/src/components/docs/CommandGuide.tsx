import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Command, type CommandItem } from '@kit/react/command'
import { Badge } from '@kit/react/badge'
import {
  LayoutDashboard,
  BookOpen,
  Store,
  Smartphone,
  SwatchBook,
  Search,
  Download,
  ExternalLink,
  Folder,
  GitPullRequest,
  PanelLeft,
  Folders,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import './command.css'

const projects: CommandItem[] = [
  { id: 'dashboard', label: 'Analytics dashboard', detail: 'React' },
  { id: 'docs', label: 'Developer docs', detail: 'Astro' },
  { id: 'shop', label: 'Storefront', detail: 'Vue' },
  { id: 'mobile', label: 'Mobile app', detail: 'Expo' },
  { id: 'design', label: 'Design system', badge: 'Current', detail: 'Kit' },
]
const pulls = [
  'Add keyboard shortcuts',
  'Align menu icons',
  'Publish release notes',
  'Improve syntax highlighting',
  'Update examples',
  'Refine mobile navigation',
  'Remove unused styles',
  'Add search tests',
  'Fix loading indicator',
  'Prepare release',
].map((label, i) => ({ label, id: 'pr' + i, detail: '#' + (152 - i) }))
const items: CommandItem[] = [
  { id: 'updates', group: 'Suggested', label: 'Check for updates' },
  { id: 'delete', group: 'Suggested', label: 'Delete thread' },
  { id: 'sidebar', group: 'Suggested', label: 'Toggle sidebar', shortcut: ['⌘', 'B'] },
  {
    id: 'projects',
    group: 'Search',
    label: 'Search projects',
    badge: projects.length,
    children: projects,
  },
  { id: 'pulls', group: 'Search', label: 'Search pull requests', badge: pulls.length, children: pulls },
  { id: 'editor', group: 'Current project', label: 'Open in editor', shortcut: ['⌘', 'O'] },
  {
    id: 'open',
    group: 'Current project',
    label: 'Open in',
    children: [
      { id: 'folder', label: 'File manager' },
      { id: 'browser', label: 'Browser' },
    ],
  },
  { id: 'remove', group: 'Current project', label: 'Remove folder', intent: 'destructive' },
]
const icons: Record<string, LucideIcon> = {
  updates: Download,
  delete: Trash2,
  sidebar: PanelLeft,
  projects: Folders,
  pulls: GitPullRequest,
  editor: Folder,
  open: ExternalLink,
  remove: Trash2,
  dashboard: LayoutDashboard,
  docs: BookOpen,
  shop: Store,
  mobile: Smartphone,
  design: SwatchBook,
  browser: ExternalLink,
  folder: Folder,
}
function icon(item: CommandItem) {
  const Icon = icons[item.id] ?? fallbackIcon(item.id)
  return <Icon />
}
function fallbackIcon(id: string) {
  return id.startsWith('pr') ? GitPullRequest : Search
}
async function search(query: string, signal: AbortSignal) {
  await new Promise<void>((done) => {
    const timer = setTimeout(done, 480)
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        done()
      },
      { once: true },
    )
  })
  return [{ id: 'all', label: 'Search workspace for “' + query + '”', detail: 'All files' }]
}
export function CommandPreview() {
  const [result, select] = useState('')
  return (
    <div className="command-sample">
      <Example>
        <Command
          items={items}
          renderIcon={icon}
          search={search}
          onSelect={(item) => select(item.label)}
          onDismiss={() => select('')}
        />
      </Example>
      <span role="status">{result && 'Selected “' + result + '”'}</span>
    </div>
  )
}
export function CommandGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Open “Search projects” to try a submenu, or type <code>dsys</code> to search across groups. The demo
        simulates a workspace request. The list and search input share one glass surface. Selecting a result
        only reports its name.
      </p>
      <ApiReference component="command" />
      <p>
        Give each entry a unique <code>id</code> and a <code>label</code>. Use <code>group</code> on adjacent
        items for a heading. Set <code>children</code> to open a submenu. Search flattens nested options,
        ranks matches and highlights the matching letters.
      </p>
      <p>
        Use <code>badge</code> for a count or a status, <code>detail</code> for secondary text and{' '}
        <code>shortcut</code> for a list of key labels. The host app handles shortcuts. Set{' '}
        <code>intent="destructive"</code> for destructive actions.
      </p>
      <p>
        Pass <code>renderIcon(item)</code> in React, Solid or Lit. In Vue use the named <code>icon</code> slot
        with <code>item</code>. In Svelte pass an <code>icon(item)</code> snippet.
      </p>
      <p>
        Pass <code>search(query, signal)</code> to the palette or a submenu. Return a promise of items and
        pass the abort signal to your request. Local matches stay available while the spinner runs. A new
        query cancels the previous request.
      </p>
      <p>
        Use <code>onSelect(item)</code> to handle a choice and <code>onDismiss</code> to close a surrounding
        dialog. In Lit, listen for <code>command-select</code> and <code>dismiss</code>. The selected item is
        in <code>event.detail</code>. Set <code>--command-height</code> to limit the list and{' '}
        <code>--command-radius</code> to adjust both corner radii. Override <code>--command-back-icon</code>,{' '}
        <code>--command-next-icon</code> or <code>--command-search-icon</code> with a CSS image to replace a
        glyph.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Tap an action or slide to it and lift to select. When the list overflows, swipe to scroll or hold
        briefly before sliding. Moving closer to an edge scrolls faster. Lift outside the list to cancel.
      </p>
      <p>
        Give the field a <code>label</code>. Arrow keys cycle through enabled options. Enter chooses one.
        Escape clears the query, then returns to the parent. With an empty query, Right opens a submenu and
        Left or Backspace goes back. Focus stays in the search field.
      </p>
    </>
  )
}
export function BadgePreview() {
  return (
    <div className="samples">
      <Example>
        <Badge>24</Badge>
      </Example>
      <Example>
        <Badge variant="accent">Current</Badge>
      </Example>
      <Example>
        <Badge variant="outline">Beta</Badge>
      </Example>
    </div>
  )
}
export function BadgeGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>Place a badge after a label to show a count or status. Numeric labels use tabular figures.</p>
      <ApiReference component="badge" />
      <p>
        Choose <code>default</code>, <code>outline</code> or <code>accent</code> with the <code>variant</code>{' '}
        prop. Set <code>--badge-accent</code> to customize the accent fill.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Use visible words for status and provide context for counts. Badges are inline labels. Place them
        inside a button or link when the surrounding action is interactive.
      </p>
    </>
  )
}
