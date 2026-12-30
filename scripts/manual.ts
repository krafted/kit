import { strToU8, zipSync } from 'fflate'

type Source = { path: string; content: string }
type Item = { name: string; files: Source[]; dependencies: string[] }

export async function manualSource(item: Item) {
  const [component] = item.name.split('-')
  const manual =
    component === 'composer' ? { files: item.files, dependencies: [] } : await primitive(item, component)
  const entries = manual.files.map((file) => [component + '/' + file.path, strToU8(file.content)])
  await Bun.write('app/public/r/' + item.name + '.zip', zipSync(Object.fromEntries(entries)))
  return { name: item.name, ...manual }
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
  if (cssImport) files.push({ path: 'lib/' + component + '.css', content: await css.text() })
  return { files, dependencies: ['@stylexjs/stylex', ...item.dependencies.slice(1)] }
}
