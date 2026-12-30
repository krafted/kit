export const componentPages = [
  { title: 'Components', href: '/#components' },
  { title: 'Badge', href: '/docs/badge' },
  { title: 'Button', href: '/docs/button' },
  { title: 'Command', href: '/docs/command' },
  { title: 'Composer', href: '/docs/composer' },
  { title: 'Context menu', href: '/docs/context-menu' },
  { title: 'Crossfade', href: '/docs/crossfade' },
  { title: 'Glass', href: '/docs/glass' },
  { title: 'Kbd', href: '/docs/kbd' },
  { title: 'Menu', href: '/docs/menu' },
  { title: 'Questionnaire', href: '/docs/questionnaire' },
  { title: 'Segmented control', href: '/docs/segmented-control' },
  { title: 'Selection group', href: '/docs/selection-group' },
  { title: 'Shimmer', href: '/docs/shimmer' },
  { title: 'Tabs', href: '/docs/tabs' },
  { title: 'Tooltip', href: '/docs/tooltip' },
  { title: 'Truncate', href: '/docs/truncate' },
  { title: 'Turn trail', href: '/docs/turn-trail' },
] as const

export const utilityPages = [
  { title: 'Action Feedback', href: '/docs/action-feedback' },
  { title: 'Confirm Action', href: '/docs/confirm-action' },
] as const
export const pages = [...componentPages, ...utilityPages]

export function neighbors(name: string) {
  const index = pages.findIndex((page) => page.title === name)
  return { previous: pages[index - 1], next: pages[index + 1] }
}

const sections = ['Preview', 'Installation', 'Usage', 'Composition', 'API Reference', 'Accessibility']
const buttonSections = [...sections.slice(0, 4), 'Variants', 'Shapes', 'Sizes', ...sections.slice(4)]
const tabSections = [...sections.slice(0, 4), 'Routing', ...sections.slice(4)]
export function headings(name: string) {
  if (name === 'Tabs') return tabSections
  return name === 'Button' ? buttonSections : sections
}
export const slug = (title: string) => title.toLowerCase().replaceAll(' ', '-')

export const mainLinks = [{ title: 'Home', href: '/' }, { title: 'Docs', href: '/docs/composer' }, pages[0]]
export const sectionLinks = [
  { title: 'Introduction', href: '/' },
  { title: 'Installation', href: '#installation' },
  { title: 'Registry', href: '/r/registry.json' },
]
