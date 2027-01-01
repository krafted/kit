import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { it, expect } from 'vitest'

type File = { path: string; content: string }
const registry = JSON.parse(readFileSync('app/public/r/registry.json', 'utf8')) as {
  items: { name: string; type: string; files: File[]; registryDependencies?: string[] }[]
}
const widgets = registry.items.filter((item) => item.type === 'registry:component')
it.each(widgets)('ships the editable $name files shown in Manual', ({ name, files }) => {
  const component = name.split('-').slice(0, -1).join('-')
  const zip = unzipSync(readFileSync('app/public/r/' + name + '.zip'))
  const manual = JSON.parse(readFileSync('app/generated/' + name + '.json', 'utf8')) as { files: File[] }
  expect(strFromU8(zip['theme.css'])).toBe(readFileSync('packages/core/theme.css', 'utf8'))
  expect(Object.keys(zip)).toEqual(manual.files.map((file) => file.path))
  for (const file of manual.files) {
    const source = strFromU8(zip[file.path])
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

it.each(['react', 'solid', 'lit', 'vue', 'svelte', 'remix'])(
  'includes Truncate and scroll helpers in Tabs for %s',
  (fw) => {
    const path = 'app/public/r/tabs-' + fw
    const item = JSON.parse(readFileSync(path + '.json', 'utf8'))
    expect(item.registryDependencies).toContain('https://kit.krafted.dev/r/truncate-' + fw + '.json')
    const zip = unzipSync(readFileSync(path + '.zip'))
    expect(zip['truncate/lib/truncate.stylex.ts']).toBeDefined()
    expect(zip['tooltip/lib/tooltip.ts']).toBeDefined()
    expect(strFromU8(zip['truncate/lib/truncate.ts'])).toContain('../../tooltip/lib/tooltip')
    expect(zip['tabs/lib/scroll-edges.ts']).toBeDefined()
  },
)

it.each(['react', 'solid', 'lit', 'vue', 'svelte', 'remix'])('installs every %s component once', (fw) => {
  const bundle = JSON.parse(readFileSync('app/public/r/all-' + fw + '.json', 'utf8')) as {
    files: File[]
    dependencies: string[]
  }
  const components = widgets.filter((item) => item.name.endsWith('-' + fw))
  const files = components.flatMap((item) => item.files)
  expect(components).toHaveLength(28)
  expect(bundle.files.map((file) => file.content)).toEqual(files.map((file) => file.content))
  expect(new Set(bundle.files.map((file) => file.path)).size).toBe(files.length)
  expect(new Set(bundle.dependencies).size).toBe(bundle.dependencies.length)
})

it('installs the same theme file for standalone components and bundles', () => {
  const theme = JSON.parse(readFileSync('app/public/r/theme.json', 'utf8'))
  expect(theme.files[0].target).toBe('@components/theme.css')
  expect(theme.files[0].content).toBe(readFileSync('packages/core/theme.css', 'utf8'))
  for (const item of registry.items.filter((entry) =>
    ['registry:component', 'registry:block'].includes(entry.type),
  )) {
    expect(item.registryDependencies).toContain('https://kit.krafted.dev/r/theme.json')
  }
})

it('ships React Button with its local child helper in both installs', () => {
  const item = JSON.parse(readFileSync('app/public/r/button-react.json', 'utf8'))
  expect(item.dependencies).toEqual(['react'])
  expect(item.files[0].content).toContain("from './lib/button-child'")
  const helper = item.files.find((file: File) => file.path === 'lib/button-child.ts')
  const zip = unzipSync(readFileSync('app/public/r/button-react.zip'))
  expect(strFromU8(zip['button/lib/button-child.ts'])).toBe(helper.content)
})
