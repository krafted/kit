import ts from 'typescript'
import { primitives } from '../app/src/lib/primitives'

const dir = 'app/src/components/'
const aliases: Record<string, string> = {
  'turn-trail': 'Trail',
  'selection-group': 'Selection',
  'context-menu': 'Context',
  'suggestion-menu': 'Suggestion',
  'segmented-control': 'Segmented',
  lightbox: 'Lightbox',
}
function moduleName(name: string) {
  if (['button', 'menu'].includes(name)) return 'PrimitivePage'
  if (name === 'badge') return 'CommandGuide'
  return symbol(name) + 'Guide'
}
function symbol(name: string) {
  return aliases[name] ?? name[0].toUpperCase() + name.slice(1)
}
async function declaration(file: string, name: string) {
  const source = await Bun.file(dir + file).text()
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true)
  const fn = tree.statements.find((s) => ts.isFunctionDeclaration(s) && s.name?.text === name)
  if (!fn) throw Error('Missing demo ' + name)
  return fn.getText(tree)
}
type Render = (name: string, source: string, numbered: boolean) => Promise<string>
export async function demos(render: Render) {
  for (const name of primitives) {
    const file = moduleName(name) + '.tsx'
    const code = await declaration('docs/' + file, symbol(name) + 'Preview')
    await save(name, file, code, render)
  }
  const stage = await declaration('Demo.tsx', 'Stage')
  const helpers = await Promise.all(
    ['Tools', 'draftActions', 'complete', 'exampleSuffix'].map((name) => declaration('Demo.tsx', name)),
  )
  const preview = await Bun.file(dir + 'docs/Preview.tsx').text()
  await save(
    'composer',
    'Demo.tsx',
    [stage, ...helpers, preview.slice(preview.indexOf('const sample ='))].join('\n\n'),
    render,
  )
}
async function save(name: string, file: string, code: string, render: Render) {
  const markup = await render(file, code, true)
  await Bun.write('app/generated/demo-' + name + '.json', JSON.stringify({ file, code, markup }))
}
