import { it, expect } from 'vitest'
import { rank } from './command'
it('ranks exact matches above fuzzy ones and flattens nested groups', () => {
  const options = [
    {
      id: 'open',
      label: 'Open',
      group: 'Actions',
      children: [
        { id: 'fuzzy', label: 'Save workspace' },
        { id: 'exact', label: 'Save' },
      ],
    },
  ]
  const results = rank(options, 'save')
  expect(results.map((row) => row.item.id)).toEqual(['exact', 'fuzzy'])
  expect(results.every((row) => !row.heading)).toBe(true)
})
