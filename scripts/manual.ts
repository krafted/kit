import { strToU8, zipSync } from 'fflate'

type Source = { path: string; content: string }
type Item = { name: string; files: Source[]; dependencies: string[] }

export function companion(component: string) {
  const companions: Record<string, string[]> = {
    'suggestion-menu': ['composer', 'glass', 'highlight'],
    command: ['badge', 'kbd', 'glass', 'highlight'],
    composer: ['glass'],
    toggle: ['glass'],
    tabs: ['truncate', 'tooltip', 'glass'],
    truncate: ['tooltip', 'glass'],
    menu: ['button', 'glass'],
    'context-menu': ['menu', 'button', 'glass'],
    questionnaire: ['button', 'tooltip', 'glass'],
    tooltip: ['glass'],
    'turn-trail': ['glass'],
    'selection-group': ['button', 'glass'],
  }
  return companions[component] ?? []
}
export async function manualSource(item: Item, items: Item[]) {
  const component = item.name.split('-').slice(0, -1).join('-')
  const manual = await editable(item, component)
  const source = await withDependency(component, companion(component), item, items, manual)
  source.files.push({ path: 'theme.css', content: await Bun.file('packages/core/theme.css').text() })
  const entries = source.files.map((file) => [file.path, strToU8(file.content)])
  await Bun.write('app/public/r/' + item.name + '.zip', zipSync(Object.fromEntries(entries)))
  return { name: item.name, ...source }
}

async function editable(item: Item, component: string) {
  if (component === 'context-menu') return { files: item.files, dependencies: [] }
  if (component !== 'composer') return primitive(item, component)
  const files = item.files.filter((file) => !file.path.includes('kbd.gen')).map(editCompletion)
  files.push({
    path: 'lib/kbd.stylex.ts',
    content: await Bun.file('packages/core/components/kbd/kbd.stylex.ts').text(),
  })
  return { files, dependencies: ['@stylexjs/stylex'] }
}
function editCompletion(file: Source) {
  if (file.path !== 'lib/completion.ts') return file
  return {
    ...file,
    content: file.content.replace("'./kbd.gen'", "'./kbd.stylex'").replace("import './kbd.gen.css'\n", ''),
  }
}
async function primitive(item: Item, component: string) {
  const [wrapper, helper] = item.files
  const base = 'packages/core/components/' + component + '/' + component
  const styles = await Bun.file(base + '.stylex.ts').text()
  const css = Bun.file(base + '.css')
  const cssImport = (await css.exists()) ? "import './" + component + ".css'\n" : ''
  const content = helper.content
    .replace("'./" + component + ".gen'", "'./" + component + ".stylex'")
    .replace("import './" + component + ".gen.css'\n", cssImport)
  const files = [
    { path: wrapper.path, content: wrapper.content },
    { path: helper.path, content },
    { path: 'lib/' + component + '.stylex.ts', content: styles },
  ]
  files.push(...item.files.slice(4))
  if (cssImport) files.push({ path: 'lib/' + component + '.css', content: await css.text() })
  return { files, dependencies: ['@stylexjs/stylex', ...item.dependencies.slice(1)] }
}

async function withDependency(
  component: string,
  deps: string[],
  item: Item,
  items: Item[],
  source: { files: Source[]; dependencies: string[] },
) {
  const files = folder(component, source.files)
  const dependencies = new Set(source.dependencies)
  for (const dep of deps) {
    const dependency = items.find((other) => other.name === item.name.replace(component + '-', dep + '-'))!
    const extra = await editable(dependency, dep)
    files.push(...folder(dep, extra.files))
    extra.dependencies.forEach((d) => dependencies.add(d))
  }
  return { files, dependencies: [...dependencies] }
}
function folder(name: string, files: Source[]) {
  return files.map((file) => ({ ...file, path: name + '/' + file.path }))
}
