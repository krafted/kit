export const componentPages = [
  { title: 'Components', href: '/#components' },
  { title: 'Accordion', href: '/docs/accordion' },
  { title: 'Badge', href: '/docs/badge' },
  { title: 'Button', href: '/docs/button' },
  { title: 'Command', href: '/docs/command' },
  { title: 'Composer', href: '/docs/composer' },
  { title: 'Context menu', href: '/docs/context-menu' },
  { title: 'Crossfade', href: '/docs/crossfade' },
  { title: 'Dialog', href: '/docs/dialog' },
  { title: 'Field', href: '/docs/field' },
  { title: 'Glass', href: '/docs/glass' },
  { title: 'Highlight', href: '/docs/highlight' },
  { title: 'Kbd', href: '/docs/kbd' },
  { title: 'Lightbox', href: '/docs/lightbox' },
  { title: 'Menu', href: '/docs/menu' },
  { title: 'Popover', href: '/docs/popover' },
  { title: 'Questionnaire', href: '/docs/questionnaire' },
  { title: 'Queue', href: '/docs/queue' },
  { title: 'Segmented control', href: '/docs/segmented-control' },
  { title: 'Selection group', href: '/docs/selection-group' },
  { title: 'Shimmer', href: '/docs/shimmer' },
  { title: 'Slider', href: '/docs/slider' },
  { title: 'Suggestion menu', href: '/docs/suggestion-menu' },
  { title: 'Table', href: '/docs/table' },
  { title: 'Tabs', href: '/docs/tabs' },
  { title: 'Toggle', href: '/docs/toggle' },
  { title: 'Toolbar', href: '/docs/toolbar' },
  { title: 'Tooltip', href: '/docs/tooltip' },
  { title: 'Truncate', href: '/docs/truncate' },
  { title: 'Turn trail', href: '/docs/turn-trail' },
] as const

export const utilityPages = [
  { title: 'Action feedback', href: '/docs/action-feedback' },
  { title: 'Confirm action', href: '/docs/confirm-action' },
  { title: 'Filter and sort', href: '/docs/filter-and-sort' },
] as const
export const themePage = { title: 'Theme', href: '/docs/theme' } as const
export const pages = [themePage, ...componentPages, ...utilityPages]

export function neighbors(name: string) {
  const index = pages.findIndex((page) => page.title === name)
  return { previous: pages[index - 1], next: pages[index + 1] }
}

const sections = ['Preview', 'Installation', 'Usage', 'Composition', 'API reference', 'Accessibility']
const buttonSections = [...sections.slice(0, 4), 'Variants', 'Shapes', 'Sizes', ...sections.slice(4)]
const tabSections = [...sections.slice(0, 4), 'Routing', ...sections.slice(4)]
const pageSections: Record<string, string[]> = {
  Tabs: tabSections,
  Button: buttonSections,
  Theme: ['Preview', 'Installation', 'Customization', 'Reference'],
}
export function headings(name: string) {
  return pageSections[name] ?? sections
}
export const slug = (title: string) => title.toLowerCase().replaceAll(' ', '-')

export const mainLinks = [
  { title: 'Home', href: '/' },
  { title: 'Docs', href: '/docs/composer' },
  componentPages[0],
]
export const sectionLinks = [
  { title: 'Introduction', href: '/' },
  { title: 'Installation', href: '#installation' },
  themePage,
  { title: 'Registry', href: '/r/registry.json' },
]
