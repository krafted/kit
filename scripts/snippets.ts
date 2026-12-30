import { preloadFile } from '@pierre/diffs/ssr'
import { frameworks, type Framework } from '../app/src/lib/frameworks'
import { options, managers, imports, usage, installCommand } from '../app/src/lib/snippets'

type Item = { name: string; dependencies: string[]; files: { path: string; content: string }[] }

export async function generateSnippets(items: Item[]) {
  const blocks: Record<string, string> = {}
  // All snippets use one theme. Store Pierre's shared styles once in the client bundle.
  let styles = ''
  async function render(name: string, contents: string, numbered?: boolean) {
    const { prerenderedHTML: html } = await preloadFile({
      file: { name, contents },
      options: options(numbered, name === 'quick.sh'),
    })
    const start = html.indexOf('<pre ')
    ensurePre(start, name)
    styles ||= html.slice(0, start)
    if (!html.startsWith(styles)) throw new Error('Inconsistent Pierre styles for ' + name)
    return html.slice(start)
  }
  for (const fw of frameworks) {
    const item = items.find((i) => i.name === 'composer-' + fw.id)!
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
  await Bun.write('app/generated/snippets.json', JSON.stringify({ styles, blocks }))
}

function samples(fw: Framework, item: Item) {
  const command = installCommand(fw)
  const entries: [string, string, boolean?][] = [
    [fw.filename, fw.example, true],
    [fw.filename, fw.example.replace('default', 'compact'), true],
    [fw.filename, imports(fw)],
    [fw.filename, usage(fw)],
    ['quick.sh', command],
  ]
  for (const { runner, install } of managers) {
    entries.push(['install.sh', command.replace('bunx', runner)])
    entries.push(['install.sh', install + ' ' + item.dependencies.join(' ')])
  }
  return entries
}

function ensurePre(start: number, name: string) {
  if (start < 0) throw new Error('Missing Pierre pre element for ' + name)
}
