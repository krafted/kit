import { readFileSync, readdirSync } from 'node:fs'
import { posix } from 'node:path'
import { expect, it } from 'vitest'

type Source = { target: string; content: string }
type Item = { name: string; files: Source[]; dependencies?: string[]; registryDependencies?: string[] }
const frameworks = ['react', 'vue', 'solid', 'lit', 'svelte', 'remix']
const dirs = frameworks.map((name) =>
  readdirSync('packages/' + name + '/components', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name),
)
const components = new Set(dirs.flat())
const { items }: { items: Item[] } = JSON.parse(readFileSync('app/public/r/registry.json', 'utf8'))
const registry = new Map(items.map((item) => [item.name, item]))

function lookup(name: string) {
  const item = registry.get(name)
  if (!item) throw Error('Missing registry item ' + name)
  return item
}
function install(name: string, installed: Set<Item>) {
  const item = lookup(name)
  if (installed.has(item)) return installed
  installed.add(item)
  item.registryDependencies?.forEach((url) => install(posix.basename(url, '.json'), installed))
  return installed
}
function imports(file: Source) {
  const matches = file.content.matchAll(/(?:\bfrom\s+|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g)
  return Array.from(matches, (match) => match[1])
}
function resolve(files: Set<string>, packages: Set<string>, target: string, id: string) {
  if (!id.startsWith('.')) return Array.from(packages).some((pkg) => id === pkg || id.startsWith(pkg + '/'))
  const path = posix.join(posix.dirname(target), id)
  return ['', '.ts', '.tsx', '.js'].some((ext) => files.has(path + ext))
}
function checkImports(name: string) {
  const installed = Array.from(install(name, new Set()))
  const files = installed.flatMap((i) => i.files)
  const targets = new Set(files.map((f) => f.target))
  const packages = new Set(
    installed.flatMap((i) => i.dependencies ?? []).map((dep) => dep.replace(/(.+)@.+$/, '$1')),
  )
  files.forEach((file) => {
    for (const id of imports(file)) {
      if (!resolve(targets, packages, file.target, id))
        throw Error(name + ' cannot resolve ' + id + ' in ' + file.target)
    }
  })
}
it.each(frameworks)('ships the same components and resolves each registry install for %s', (name) => {
  const bundle = registry.get('all-' + name)!
  expect(new Set(bundle.files.map((file) => file.target.split('/')[1]))).toEqual(components)
  for (const component of components) checkImports(component + '-' + name)
})
