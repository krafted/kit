import { generateSnippets } from './snippets'
const homepage = 'https://kit.krafted.dev'
const frameworks = { react: 'tsx', solid: 'tsx', lit: 'ts', vue: 'ts' }
const items = await Promise.all(Object.entries(frameworks).map(makeItem))
await generateSnippets(items)
await Bun.write(
  'app/public/r/registry.json',
  JSON.stringify({
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'kit',
    homepage,
    items,
  }),
)

async function makeItem([framework, ext]: string[]) {
  const name = 'composer-' + framework
  const component = 'composer.' + ext
  const source = await Bun.file(`packages/${framework}/components/composer/${component}`).text()
  const files = [
    file(
      component,
      source
        .replace('@kit/core/layout', './lib/layout')
        .replace('@kit/core/keyboard', './lib/keyboard')
        .replace('@kit/core/composer.css', './composer.css'),
    ),
    file('lib/orbit.ts', await Bun.file('packages/core/lib/orbit.ts').text()),
    file('lib/layout.ts', await Bun.file('packages/core/lib/layout.ts').text()),
    file('lib/keyboard.ts', await Bun.file('packages/core/lib/keyboard.ts').text()),
    file('composer.css', await Bun.file('packages/core/components/composer/composer.css').text()),
  ]
  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:component',
    title: 'Composer',
    dependencies: [framework === 'solid' ? 'solid-js@^1.9' : framework],
    files,
  }
  await Bun.write('app/public/r/' + name + '.json', JSON.stringify(item))
  return item
}
function file(path: string, content: string) {
  return { path, content, type: 'registry:file', target: '@components/composer/' + path }
}
export {}
