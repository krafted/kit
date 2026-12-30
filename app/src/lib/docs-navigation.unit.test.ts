import { expect, it } from 'vitest'
import { headings, neighbors } from './docs-navigation'

it('moves between adjacent component pages and stops at Truncate', () => {
  expect(neighbors('Button').previous.href).toBe('/#components')
  expect(neighbors('Button').next.href).toBe('/docs/composer')
  expect(neighbors('Composer').previous.href).toBe('/docs/button')
  expect(neighbors('Composer').next.href).toBe('/docs/menu')
  expect(neighbors('Menu').previous.href).toBe('/docs/composer')
  expect(neighbors('Menu').next.href).toBe('/docs/truncate')
  expect(neighbors('Truncate').previous.href).toBe('/docs/menu')
  expect(neighbors('Truncate').next).toBeUndefined()
})

it('includes the shape, size and variant examples only on Button', () => {
  expect(headings('Button').slice(4, 7)).toEqual(['Variants', 'Shapes', 'Sizes'])
  expect(headings('Menu')).not.toContain('Shapes')
  expect(headings('Composer')).not.toContain('Shapes')
})
