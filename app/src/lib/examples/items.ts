import type { CommandItem } from '@kit/react/command'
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
export const items: CommandItem[] = [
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
