import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { it, expect } from 'vitest'

type File = { path: string; content: string }
const registry = JSON.parse(readFileSync('app/public/r/registry.json', 'utf8')) as {
  items: { name: string; files: File[] }[]
}
const widgets = registry.items.filter((item) => item.name.match(/-(react|solid|lit|vue|svelte|remix)$/))
it.each(widgets)('ships the editable $name files shown in Manual', ({ name, files }) => {
  const component = name.split('-').slice(0, -1).join('-')
  const zip = unzipSync(readFileSync('app/public/r/' + name + '.zip'))
  const manual = JSON.parse(readFileSync('app/generated/' + name + '.json', 'utf8')) as { files: File[] }
  const prefix = sourcePrefix(component)
  expect(Object.keys(zip)).toEqual(manual.files.map((file) => prefix + file.path))
  for (const file of manual.files) {
    const source = strFromU8(zip[prefix + file.path])
    expect(source).toBe(file.content)
    expect(source).not.toMatch(/\.gen\.|@kit\//)
  }
  if (['composer', 'context-menu'].includes(component)) return
  expect(manual.files.some((file) => file.path.endsWith('.stylex.ts'))).toBe(true)
  expect(files.some((file) => file.path.endsWith('.gen.css'))).toBe(true)
})

it.each(['menu', 'selection-group'])('includes Button in registry and manual %s installs', (component) => {
  for (const fw of ['react', 'solid', 'lit', 'vue', 'svelte', 'remix']) {
    const item = JSON.parse(readFileSync('app/public/r/' + component + '-' + fw + '.json', 'utf8'))
    expect(item.registryDependencies).toContain('https://kit.krafted.dev/r/button-' + fw + '.json')
    const zip = unzipSync(readFileSync('app/public/r/' + component + '-' + fw + '.zip'))
    expect(zip['button/lib/button.stylex.ts']).toBeDefined()
  }
})

function sourcePrefix(component: string) {
  return [
    'composer',
    'menu',
    'context-menu',
    'questionnaire',
    'tooltip',
    'turn-trail',
    'selection-group',
    'tabs',
    'command',
  ].includes(component)
    ? ''
    : component + '/'
}
it.each(['react', 'solid', 'lit', 'vue', 'svelte', 'remix'])(
  'includes Truncate and scroll helpers in Tabs for %s',
  (fw) => {
    const path = 'app/public/r/tabs-' + fw
    const item = JSON.parse(readFileSync(path + '.json', 'utf8'))
    expect(item.registryDependencies).toContain('https://kit.krafted.dev/r/truncate-' + fw + '.json')
    const zip = unzipSync(readFileSync(path + '.zip'))
    expect(zip['truncate/lib/truncate.stylex.ts']).toBeDefined()
    expect(zip['tabs/lib/scroll-edges.ts']).toBeDefined()
  },
)
