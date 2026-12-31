import { describe } from './parts'
import { complete, type Part } from './contracts'
import ts from 'typescript'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve, basename, dirname } from 'node:path'
import manifest from '../../packages/react/package.json'

const components = Object.keys(manifest.exports).map((key) => key.slice(2))
const frameworks = ['react', 'solid', 'remix', 'vue', 'svelte', 'lit']
const sources = new Map<string, string>()
function svelteFiles(dir: string) {
  return readdirSync(dir)
    .filter((f) => /^[A-Z]\w+\.svelte$/.test(f))
    .map((f) => {
      const path = resolve(dir, f)
      const script = readFileSync(path, 'utf8')
        .split('</script>')[0]
        .replace(/^<script[^>]*>/, '')
      sources.set(path + '.ts', script + '\nexport {}')
      return path + '.ts'
    })
}
function files(fw: string, slug: string) {
  const dir = resolve('packages', fw, 'components', slug)
  if (fw === 'svelte') return svelteFiles(dir)
  const extension = ['react', 'solid', 'remix'].includes(fw) ? '.tsx' : '.ts'
  return [resolve(dir, slug + extension)]
}
const roots = frameworks.flatMap((fw) => components.flatMap((slug) => files(fw, slug)))
const options: ts.CompilerOptions = {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  target: ts.ScriptTarget.ESNext,
  jsx: ts.JsxEmit.ReactJSX,
  types: [],
  skipLibCheck: true,
}
const host = ts.createCompilerHost(options)
const read = host.readFile
host.readFile = (path) => sources.get(path) ?? read(path)
const program = ts.createProgram(roots, options, host)
const checker = program.getTypeChecker()
function local(symbol: ts.Symbol) {
  return symbol.declarations?.some((d) => d.getSourceFile().fileName.includes('/packages/'))
}
function field(symbol: ts.Symbol, node: ts.Node) {
  const type = checker.getTypeOfSymbolAtLocation(symbol, node)
  const text = checker.typeToString(type, node, ts.TypeFormatFlags.NoTruncation)
  return {
    name: symbol.name,
    type: text.replace(/ \| undefined$/, '').replace(/^undefined \| /, ''),
    required: !(symbol.flags & ts.SymbolFlags.Optional) && !text.includes('undefined'),
  }
}
function fields(type: ts.Type | undefined, node: ts.Node) {
  return (
    type
      ?.getProperties()
      .filter(local)
      .map((s) => field(s, node)) ?? []
  )
}
function vueProps(type: ts.Type, node: ts.Node) {
  const instance = type.getConstructSignatures()[0]?.getReturnType()
  const vue = instance?.getProperty('$props')
  return propertyType(vue, node)
}
function propertyType(vue: ts.Symbol | undefined, node: ts.Node) {
  if (vue) return checker.getTypeOfSymbolAtLocation(vue, node)
}
function props(type: ts.Type, node: ts.Node, fw: string) {
  if (fw === 'vue') return vueProps(type, node) ?? callProps(type, node)
  const arg = callProps(type, node)
  return adapt(arg, node, fw)
}
function callProps(type: ts.Type, node: ts.Node) {
  const param = type.getCallSignatures()[0]?.parameters[0]
  if (!param) return
  return checker.getTypeOfSymbolAtLocation(param, node)
}
function adapt(arg: ts.Type | undefined, node: ts.Node, fw: string) {
  if (!arg) return
  if (fw !== 'remix') return arg
  const p = arg.getProperty('props')
  return checker.getTypeOfSymbolAtLocation(p!, node)
}
function jsx(file: ts.SourceFile, fw: string, base: string) {
  const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(file)!)
  const component = exports.find((s) => s.name === base)!
  const type = checker.getTypeOfSymbolAtLocation(component, file)
  const parts = type.getProperties().filter(local)
  function part(name: string, t: ts.Type) {
    const input = props(t, file, fw)
    return { name, fields: fields(input, file) }
  }
  if (!parts.length) return [part(base, type)]
  return parts.map((p) => part(base + '.' + p.name, checker.getTypeOfSymbolAtLocation(p, file)))
}
function lit(file: ts.SourceFile) {
  return [...file.text.matchAll(/define\('([^']+)', (\w+)\)/g)].map(([, name, id]) => {
    const cls = file.statements.filter(ts.isClassDeclaration).find((x) => x.name?.text === id)!
    const props = checker
      .getTypeAtLocation(cls)
      .getProperties()
      .filter((p) =>
        p.declarations?.some(
          (d) =>
            ts.isPropertyDeclaration(d) && d.modifiers?.some((m) => m.kind === ts.SyntaxKind.DeclareKeyword),
        ),
      )
    return { name, fields: props.map((s) => field(s, cls)) }
  })
}
function svelte(file: ts.SourceFile, base: string) {
  const name = basename(file.fileName, '.svelte.ts')
  return [{ name: name === base ? name : base + '.' + name, fields: svelteFields(file) }]
}
function svelteFields(file: ts.SourceFile) {
  const variables = file.statements
    .filter(ts.isVariableStatement)
    .flatMap((v) => [...v.declarationList.declarations])
  const input = variables.find((v) => v.initializer?.getText(file) === '$props()')?.type
  return fields(input && checker.getTypeFromTypeNode(input), file)
}
function extract(file: ts.SourceFile, fw: string, base: string) {
  if (fw === 'lit') return lit(file)
  if (fw === 'svelte') return svelte(file, base)
  return jsx(file, fw, base)
}
const data: Record<string, Record<string, Part[]>> = {}
for (const path of roots) {
  const slug = basename(dirname(path))
  const fw = basename(dirname(dirname(dirname(path))))
  const name = slug.replace(/(^|-)(\w)/g, (_, a, b) => b.toUpperCase())
  const group = (data[slug] ??= {})
  const parts = (group[fw] ??= [])
  parts.push(...extract(program.getSourceFile(path)!, fw, name))
}
complete(data)

function records(path: string, names: string[]) {
  const file = program.getSourceFile(resolve('packages/core/' + path + '.ts'))!
  return names.map((name) => {
    const node = file.statements.filter(ts.isTypeAliasDeclaration).find((d) => d.name.text === name)!
    const type = checker.getTypeAtLocation(node)
    const props = fields(type, node)
    return {
      name,
      id: name,
      fields: props,
      element: 'type',
      content: ts.isTypeLiteralNode(node.type) ? undefined : node.type.getText(file),
    }
  })
}
const nested: Record<string, ReturnType<typeof records>> = {
  command: records('components/command/command', ['CommandItem', 'CommandSearch']),
  questionnaire: records('components/questionnaire/questionnaire', ['Question', 'Choice', 'Answers']),
  'suggestion-menu': records('components/suggestion-menu/suggestion-menu', ['Suggestion']),
  highlight: records('lib/filter-and-sort', ['Part']),
}
function build(slug: string, group: Record<string, Part[]>) {
  const pages = Object.entries(group).map(([fw, parts]) => {
    const tables = parts.map((p) => describe(slug, fw, p)).sort((a, b) => a.index - b.index)
    return [fw, tables.map(({ index, ...part }) => part)]
  })
  return { ...Object.fromEntries(pages), types: nested[slug] ?? [] }
}
const catalog = Object.fromEntries(Object.entries(data).map(([slug, group]) => [slug, build(slug, group)]))
await Bun.write('app/generated/api.json', JSON.stringify(catalog))
