import fuzzysort from 'fuzzysort'
export type Part = { text: string; match: boolean }
export function filterAndSort<T extends { label: string }>(items: readonly T[], query: string) {
  const term = query.trim()
  if (!term) return items.map((item) => ({ item, parts: plain(item.label) }))
  return fuzzysort.go(term, items, { key: 'label' }).map(matched<T>)
}
function matched<T>(result: Fuzzysort.KeyResult<T>) {
  const parts = result
    .highlight((text) => ({ text, match: true }))
    .map((part) => (typeof part === 'string' ? { text: part, match: false } : part))
  return { item: result.obj, parts }
}

function plain(text: string): Part[] {
  return [{ text, match: false }]
}
export function highlightParts(text: string, query = '') {
  const [result] = filterAndSort([{ label: text }], query)
  return result ? result.parts : plain(text)
}
