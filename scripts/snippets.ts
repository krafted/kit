import { themeCommand, themeOverrides } from '../app/src/lib/theme-examples'
import { routingExample, orderExample } from '../app/src/lib/tabs-routing'
import { samples as examples, type Utility, utilityCommand } from '../app/src/lib/utilities'
import { manualSource } from './manual'
import { fileIcons } from './file-icons'
import { primitiveExample, type Primitive } from '../app/src/lib/primitives'
import { preloadFile } from '@pierre/diffs/ssr'
import { composerSetup, frameworks, type Framework } from '../app/src/lib/frameworks'
import {
  exampleFilename,
  snippetFile,
  options,
  managers,
  imports,
  usage,
  installCommand,
} from '../app/src/lib/snippets'

type Item = { name: string; dependencies: string[]; files: { path: string; content: string }[] }

export async function generateSnippets(items: Item[], utils: Item[]) {
  const blocks: Record<string, string> = {}
  // All snippets share the same light and dark palettes. Store Pierre's shared styles once in the client bundle.
  let styles = ''
  async function render(name: string, contents: string, numbered?: boolean) {
    const { prerenderedHTML: html } = await preloadFile({
      file: snippetFile(name, contents),
      options: options(numbered, name === 'quick.sh'),
    })
    const start = html.indexOf('<pre ')
    ensurePre(start, name)
    styles ||= html.slice(0, start)
    if (!html.startsWith(styles)) throw new Error('Inconsistent Pierre styles for ' + name)
    return html.slice(start)
  }
  for (const registry of items) {
    const item = await manualSource(registry, items)
    const fw = frameworks.find((f) => item.name.endsWith('-' + f.id))!
    for (const [name, value, numbered] of samples(fw, item)) {
      blocks[name + '\n' + value] = await render(name, value, numbered)
    }
    const files = await Promise.all(
      item.files.map(async (file) => ({
        ...file,
        markup: await render(file.path, file.content, true),
      })),
    )
    await Bun.write(
      'app/generated/' + item.name + '.json',
      JSON.stringify({ files, dependencies: item.dependencies }),
    )
  }
  blocks['WorkspaceTabs.tsx\n' + orderExample] = await render('WorkspaceTabs.tsx', orderExample)
  blocks['ReviewTabs.tsx\n' + routingExample] = await render('ReviewTabs.tsx', routingExample)
  await renderTheme(blocks, render)
  await renderUtilities(utils, blocks, render)
  await Bun.write('app/generated/snippets.json', JSON.stringify({ styles, blocks, icons: fileIcons() }))
}

function samples(fw: Framework, item: Item) {
  const component = item.name.split('-').slice(0, -1).join('-')
  const filename = exampleFilename(component, fw)
  const command = installCommand(fw, component)
  const entries: [string, string, boolean?][] = [
    [filename, composerSetup(fw, 'default', true), true],
    [filename, composerSetup(fw, 'default', false), true],
    [filename, composerSetup(fw, 'compact', true), true],
    [filename, composerSetup(fw, 'compact', false), true],
    [filename, imports(fw)],
    [filename, usage(fw)],
  ]
  if (component === 'composer') {
    managers.forEach(({ runner }) => {
      entries.push(['quick.sh', installCommand(fw, 'all').replace('bunx', runner)])
    })
  } else {
    entries.length = 0
    for (const value of primitiveExample(component as Primitive, fw)) entries.push([filename, value])
  }
  return addCommands(entries, command, item)
}
function addCommands(entries: [string, string, boolean?][], command: string, item: Item) {
  for (const { runner, install } of managers) {
    const value = command.replace('bunx', runner)
    entries.push(['install.sh', value])
    if (item.dependencies.length) entries.push(['install.sh', install + ' ' + item.dependencies.join(' ')])
  }
  return entries
}

function ensurePre(start: number, name: string) {
  if (start < 0) throw new Error('Missing Pierre pre element for ' + name)
}

async function renderUtilities(
  utils: Item[],
  blocks: Record<string, string>,
  render: (name: string, contents: string, numbered?: boolean) => Promise<string>,
) {
  for (const util of utils) {
    const name = util.name as Utility
    const file = util.files[0]
    blocks[file.path + '\n' + file.content] = await render(file.path, file.content, true)
    const filename = exampleFilename(name)
    blocks[filename + '\n' + examples[name]] = await render(filename, examples[name])
    for (const [, value] of addCommands([], utilityCommand(name), util))
      blocks['install.sh\n' + value] = await render('install.sh', value)
  }
}

async function renderTheme(
  blocks: Record<string, string>,
  render: (name: string, contents: string, numbered?: boolean) => Promise<string>,
) {
  const theme = await Bun.file('packages/core/theme.css').text()
  blocks['theme.css\n' + theme] = await render('theme.css', theme, true)
  blocks['app.css\n' + themeOverrides] = await render('app.css', themeOverrides)
  for (const { runner } of managers) {
    const command = themeCommand.replace('bunx', runner)
    blocks['install.sh\n' + command] = await render('install.sh', command)
  }
}
