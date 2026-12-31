import { expect, it } from 'vitest'
import { filterAndSort, highlightParts } from './filter-and-sort'
it('ranks, highlights and keeps the original items', () => {
  const items = [{ label: 'Project notes' }, { label: 'Design' }, { label: 'PRJ' }]
  const results = filterAndSort(items, 'prj')
  expect(results.map((row) => row.item)).toEqual([items[2], items[0]])
  expect(results[1].item).toBe(items[0])
  expect(results[1].parts.filter((p) => p.match).map((p) => p.text)).toEqual(['Pr', 'j'])
  expect(filterAndSort(items, ' ').map((row) => row.item)).toEqual(items)
  expect(highlightParts('Project notes', 'xyz')).toEqual([{ text: 'Project notes', match: false }])
})
