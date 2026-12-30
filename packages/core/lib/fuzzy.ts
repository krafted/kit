import fuzzysort from 'fuzzysort'
export function fuzzy<T extends { label: string }>(items: readonly T[], query: string) {
  return fuzzysort.go(query, items, { key: 'label' }).map(matched<T>)
}
function matched<T>(result: Fuzzysort.KeyResult<T>) {
  const parts = result
    .highlight((text) => ({ text, match: true }))
    .map((part) => (typeof part === 'string' ? { text: part, match: false } : part))
  return { item: result.obj, parts }
}
