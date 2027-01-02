import { utilities, titles, type Utility } from '../app/src/lib/utilities'
import { companion } from './manual'
import { generateSnippets } from './snippets'
const homepage = 'https://kit.krafted.dev'
const themeUrl = homepage + '/r/theme.json'
const theme = {
  $schema: 'https://ui.shadcn.com/schema/registry-item.json',
  name: 'theme',
  title: 'Kit theme',
  type: 'registry:file',
  files: [
    {
      path: 'theme.css',
      type: 'registry:file',
      target: '@components/theme.css',
      content: await Bun.file('packages/core/theme.css').text(),
    },
  ],
}
await Bun.write('app/public/r/theme.json', JSON.stringify(theme))
const frameworks = { react: 'tsx', remix: 'tsx', solid: 'tsx', lit: 'ts', vue: 'ts', svelte: 'ts' }
const components = [
  'composer',
  'field',
  'badge',
  'kbd',
  'glass',
  'questionnaire',
  'queue',
  'lightbox',
  'highlight',
  'slider',
  'toggle',
  'suggestion-menu',
  'accordion',
  'dialog',
  'toolbar',
  'popover',
  'tooltip',
  'segmented-control',
  'command',
  'button',
  'menu',
  'context-menu',
  'truncate',
  'turn-trail',
  'selection-group',
  'crossfade',
  'shimmer',
  'table',
  'tabs',
]
const items = await Promise.all(
  components.flatMap((component) =>
    Object.entries(frameworks).map(([framework, ext]) => makeItem(component, framework, ext)),
  ),
)
const bundles = await Promise.all(Object.keys(frameworks).map(makeBundle))
const utils = await Promise.all(utilities.map(makeUtility))
await generateSnippets(items, utils)
await Bun.write(
  'app/public/r/registry.json',
  JSON.stringify({
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'kit',
    homepage,
    items: [theme, ...items, ...utils, ...bundles],
  }),
)

async function makeItem(component: string, framework: string, ext: string) {
  const name = component + '-' + framework
  const filename = component + '.' + ext
  const source = await Bun.file(`packages/${framework}/components/${component}/${filename}`).text()
  const files = [
    {
      path: filename,
      content: source
        .replace('../../lib/element', './lib/element')
        .replace('../../lib/button-child', './lib/button-child')
        .replaceAll('@kit/core/', './lib/')
        .replace('./lib/composer.css', './composer.css'),
    },
    ...(await shared(component)),
    ...(await reactParts(name)),
    ...(framework === 'lit' ? [await read('lib/element.ts', 'packages/lit/lib/element.ts')] : []),
    ...(framework === 'svelte' ? await svelteParts(component) : []),
  ]
  const dependencies = [runtime(framework)]
  addDependencies(name, dependencies)
  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:component',
    title: title(component),
    dependencies,
    registryDependencies: related(component, framework),
    files: files.map((file) => ({
      ...file,
      type: 'registry:file',
      target: `@components/${component}/${file.path}`,
    })),
  }
  await Bun.write('app/public/r/' + name + '.json', JSON.stringify(item))
  return item
}
function addDependencies(name: string, dependencies: string[]) {
  if (name.startsWith('truncate-')) dependencies.push('@chenglou/pretext@^1.0.0')
  queueDependency(name, dependencies)
  extraDependencies(name, dependencies)
}
function queueDependency(name: string, dependencies: string[]) {
  if (name.startsWith('queue-')) dependencies.push('@pierre/trees@1.5.0')
}
function extraDependencies(name: string, dependencies: string[]) {
  if (/^(kbd|command|questionnaire|queue|suggestion-menu|lightbox)-/.test(name))
    dependencies.push('lucide@^1.97.0')
  suggestionDependencies(name, dependencies)
}
function suggestionDependencies(name: string, dependencies: string[]) {
  if (name.startsWith('suggestion-menu-'))
    dependencies.push(
      'prosemirror-commands@^1.7.3',
      'prosemirror-history@^1.5.3',
      'prosemirror-keymap@^1.2.3',
      'prosemirror-model@^1.26.0',
      'prosemirror-state@^1.4.4',
      'prosemirror-view@^1.46.0',
    )
  if (/^highlight-/.test(name)) dependencies.push('fuzzysort@^3.1.0')
}
function runtime(framework: string) {
  return (
    ({ remix: 'remix@^3.5.0', solid: 'solid-js@^1.9', svelte: 'svelte@^5.40.0' } as Record<string, string>)[
      framework
    ] ?? framework
  )
}
async function reactParts(name: string) {
  if (name !== 'button-react') return []
  return [await read('lib/button-child.ts', 'packages/react/lib/button-child.ts')]
}
async function svelteParts(component: string) {
  const dir = 'packages/svelte/components/' + component
  const paths = [...new Bun.Glob('*.svelte').scanSync(dir)]
    .filter((path) => !path.endsWith('.test.svelte'))
    .sort()
  if (component === 'composer') paths.push('turn.ts')
  return Promise.all(
    paths.map(async (path) => {
      const content = await Bun.file(dir + '/' + path).text()
      return {
        path,
        content: content.replaceAll('@kit/core/', './lib/').replace('./lib/composer.css', './composer.css'),
      }
    }),
  )
}
function shared(component: string) {
  if (component === 'context-menu') return []
  const dir = 'packages/core/components/' + component + '/'
  if (component === 'composer')
    return Promise.all([
      read('lib/completion.ts', 'packages/core/lib/completion.ts'),
      read('lib/orbit.ts', 'packages/core/lib/orbit.ts'),
      read('lib/context.ts', 'packages/core/lib/context.ts'),
      read('context.css', dir + 'context.css'),
      read('lib/layout.ts', 'packages/core/lib/layout.ts'),
      read('lib/keyboard.ts', 'packages/core/lib/keyboard.ts'),
      read('composer.css', dir + 'composer.css'),
    ])
  return Promise.all([
    ...['.ts', '.gen.ts', '.gen.css'].map((ext) => read('lib/' + component + ext, dir + component + ext)),
    ...lensFiles(component),
    ...anchorFiles(component),
    ...swipeFiles(component),
    ...searchFiles(component),
    ...edges(component),
    ...rowHighlight(component),
    ...iconMask(component),
  ])
}
function lensFiles(component: string) {
  return component === 'glass'
    ? ['refraction', 'backdrop'].map((name) =>
        read('lib/' + name + '.ts', 'packages/core/lib/' + name + '.ts'),
      )
    : []
}
function anchorFiles(component: string) {
  if (!['menu', 'tabs', 'turn-trail', 'tooltip', 'popover', 'selection-group'].includes(component)) return []
  return [read('lib/anchor.ts', 'packages/core/lib/anchor.ts')]
}
function searchFiles(component: string) {
  if (!['highlight', 'suggestion-menu'].includes(component)) return []
  const parts = component === 'highlight' ? ['filter-and-sort'] : ['suggestion-editor', 'suggestion-list']
  return parts.map((name) => read('lib/' + name + '.ts', 'packages/core/lib/' + name + '.ts'))
}
function swipeFiles(component: string) {
  const files: Record<string, string[]> = {
    lightbox: ['lightbox-swipe.ts'],
    tooltip: ['preview-motion.ts', 'swipe-preview.ts'],
    tabs: ['preview-motion.ts', 'swipe-preview.ts', 'list-preview.ts'],
    'turn-trail': ['preview-motion.ts', 'swipe-preview.ts', 'list-preview.ts'],
  }
  return (files[component] ?? []).map((name) => read('lib/' + name, 'packages/core/lib/' + name))
}
function rowHighlight(component: string) {
  if (!['suggestion-menu', 'command', 'menu', 'questionnaire'].includes(component)) return []
  return ['row-highlight.ts', 'row-highlight.css'].map((name) =>
    read('lib/' + name, 'packages/core/lib/' + name),
  )
}
function iconMask(component: string) {
  return ['suggestion-menu', 'command', 'kbd', 'questionnaire', 'queue', 'lightbox'].includes(component)
    ? [read('lib/icon-mask.ts', 'packages/core/lib/icon-mask.ts')]
    : []
}
function edges(component: string) {
  if (!['suggestion-menu', 'turn-trail', 'tabs', 'command', 'menu', 'lightbox'].includes(component)) return []
  return edgeFiles(component)
}
function edgeFiles(component: string) {
  const files = ['scroll-edges.ts', 'scroll-edges.css']
  if (['tabs', 'command', 'menu'].includes(component)) files.push('touch-drag.ts')
  if (component === 'tabs') files.push('tab-order.ts')
  return files.map((name) => read('lib/' + name, 'packages/core/lib/' + name))
}
async function read(path: string, source: string) {
  return {
    path,
    content: (await Bun.file(source).text())
      .replace("@import '../../theme.css'", "@import '../theme.css'")
      .replaceAll("'../components/suggestion-menu/suggestion-menu'", "'./suggestion-menu'")
      .replaceAll("'../components/highlight/highlight'", "'../../highlight/lib/highlight'")
      .replaceAll("'../highlight/highlight'", "'../../highlight/lib/highlight'")
      .replaceAll('../../lib/', './')
      .replaceAll("'../components/popover/popover'", "'../../popover/lib/popover'")
      .replaceAll("'../components/glass/glass'", "'../../glass/lib/glass'")
      .replaceAll("'../tooltip/tooltip'", "'../../tooltip/lib/tooltip'")
      .replaceAll("'../glass/glass'", "'../../glass/lib/glass'"),
  }
}

async function makeUtility(name: Utility) {
  const file = await read(name + '.ts', 'packages/core/lib/' + name + '.ts')
  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    title: titles[name],
    type: 'registry:lib',
    dependencies: name === 'filter-and-sort' ? ['fuzzysort@^3.1.0'] : [],
    files: [{ ...file, type: 'registry:lib', target: '@lib/' + file.path }],
  }
  await Bun.write('app/public/r/' + name + '.json', JSON.stringify(item))
  return item
}

function related(component: string, framework: string) {
  const dep = companion(component)
  return [themeUrl, ...dep.map((name) => homepage + '/r/' + name + '-' + framework + '.json')]
}

function title(component: string) {
  return component
    .split('-')
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join('')
}

async function makeBundle(framework: string) {
  const selected = items.filter((item) => item.name.endsWith('-' + framework))
  const name = 'all-' + framework
  const bundle = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:block',
    registryDependencies: [themeUrl],
    title: 'All Kit components for ' + framework,
    dependencies: [...new Set(selected.flatMap((item) => item.dependencies))],
    files: selected.flatMap((item) =>
      item.files.map((file) => ({ ...file, path: file.target.replace('@components/', '') })),
    ),
  }
  await Bun.write('app/public/r/' + name + '.json', JSON.stringify(bundle))
  return bundle
}
