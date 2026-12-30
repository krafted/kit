import { utilities, titles, type Utility } from '../app/src/lib/utilities'
import { generateSnippets } from './snippets'
const homepage = 'https://kit.krafted.dev'
const frameworks = { react: 'tsx', solid: 'tsx', lit: 'ts', vue: 'ts' }
const components = ['composer', 'button', 'menu', 'truncate', 'turn-trail', 'selection-group']
const items = await Promise.all(
  components.flatMap((component) =>
    Object.entries(frameworks).map(([framework, ext]) => makeItem(component, framework, ext)),
  ),
)
const utils = await Promise.all(utilities.map(makeUtility))
await generateSnippets(items, utils)
await Bun.write(
  'app/public/r/registry.json',
  JSON.stringify({
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'kit',
    homepage,
    items: [...items, ...utils],
  }),
)

async function makeItem(component: string, framework: string, ext: string) {
  const name = component + '-' + framework
  const filename = component + '.' + ext
  const source = await Bun.file(`packages/${framework}/components/${component}/${filename}`).text()
  const files = [
    {
      path: filename,
      content: source.replaceAll('@kit/core/', './lib/').replace('./lib/composer.css', './composer.css'),
    },
    ...(await shared(component)),
  ]
  const dependencies = [framework === 'solid' ? 'solid-js@^1.9' : framework]
  if (name === 'button-react') dependencies.push('@radix-ui/react-slot')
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
function shared(component: string) {
  const dir = 'packages/core/components/' + component + '/'
  if (component === 'composer')
    return Promise.all([
      read('lib/orbit.ts', 'packages/core/lib/orbit.ts'),
      read('lib/layout.ts', 'packages/core/lib/layout.ts'),
      read('lib/keyboard.ts', 'packages/core/lib/keyboard.ts'),
      read('composer.css', dir + 'composer.css'),
    ])
  return Promise.all(
    ['.ts', '.gen.ts', '.gen.css'].map((ext) => read('lib/' + component + ext, dir + component + ext)),
  )
}
async function read(path: string, source: string) {
  return { path, content: await Bun.file(source).text() }
}

async function makeUtility(name: Utility) {
  const file = await read(name + '.ts', 'packages/core/lib/' + name + '.ts')
  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    title: titles[name],
    type: 'registry:lib',
    dependencies: [],
    files: [{ ...file, type: 'registry:lib', target: '@lib/' + file.path }],
  }
  await Bun.write('app/public/r/' + name + '.json', JSON.stringify(item))
  return item
}

function related(component: string, framework: string) {
  return ['menu', 'selection-group'].includes(component)
    ? [homepage + '/r/button-' + framework + '.json']
    : []
}

function title(component: string) {
  if (component === 'selection-group') return 'SelectionGroup'
  return component === 'turn-trail' ? 'TurnTrail' : component[0].toUpperCase() + component.slice(1)
}
