import {
  Folder,
  GitPullRequest,
  GitMerge,
  GitPullRequestDraft,
  FileText,
  type LucideIcon,
} from 'lucide-react'
export type Row = { icon: LucideIcon; label: string; detail?: string }
export type Entry = { name: string; icon: LucideIcon; rows: Row[] }
export const workspace: Entry[] = [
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
