import { createFileTreeIconResolver, getBuiltInSpriteSheet } from '@pierre/trees'

export function fileIcons() {
  const sheet = getBuiltInSpriteSheet('complete')
  const resolver = createFileTreeIconResolver({ set: 'complete', colored: true })
  const ids: Record<string, { name: string; token: string }> = {}
  const symbols = new Set<string>()
  for (const ext of ['ts', 'tsx', 'vue', 'svelte', 'css', 'sh']) {
    const { name, token } = resolver.resolveIcon('file-tree-icon-file', 'example.' + ext)
    if (!token) throw new Error('Missing Pierre token for ' + ext)
    symbols.add(symbolFor(sheet, name))
    ids[ext] = { name, token }
  }
  return { ids, symbols: [...symbols].join('') }
}

function symbolFor(sheet: string, name: string) {
  const start = sheet.indexOf('<symbol id="' + name + '"')
  const end = sheet.indexOf('</symbol>', start)
  if (start < 0 || end < 0) throw new Error('Missing Pierre icon for ' + name)
  return sheet.slice(start, end + '</symbol>'.length)
}
