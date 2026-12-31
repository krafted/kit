import { expect, it } from 'vitest'
import { headings, neighbors } from './docs-navigation'

it('moves between adjacent component pages and continues into Utils', () => {
  expect(neighbors('Badge').previous.href).toBe('/#components')
  expect(neighbors('Button').previous.href).toBe('/docs/badge')
  expect(neighbors('Button').next.href).toBe('/docs/command')
  expect(neighbors('Composer').previous.href).toBe('/docs/command')
  expect(neighbors('Composer').next.href).toBe('/docs/context-menu')
  expect(neighbors('Context menu').next.href).toBe('/docs/crossfade')
  expect(neighbors('Crossfade').next.href).toBe('/docs/glass')
  expect(neighbors('Glass').next.href).toBe('/docs/highlight')
  expect(neighbors('Lightbox').previous.href).toBe('/docs/kbd')
  expect(neighbors('Menu').previous.href).toBe('/docs/lightbox')
  expect(neighbors('Menu').next.href).toBe('/docs/questionnaire')
  expect(neighbors('Questionnaire').next.href).toBe('/docs/queue')
  expect(neighbors('Queue').next.href).toBe('/docs/segmented-control')
  expect(neighbors('Segmented control').next.href).toBe('/docs/selection-group')
  expect(neighbors('Selection group').next.href).toBe('/docs/shimmer')
  expect(neighbors('Shimmer').next.href).toBe('/docs/suggestion-menu')
  expect(neighbors('Suggestion menu').next.href).toBe('/docs/tabs')
  expect(neighbors('Tooltip').previous.href).toBe('/docs/toggle')
  expect(neighbors('Truncate').previous.href).toBe('/docs/tooltip')
  expect(neighbors('Truncate').next.href).toBe('/docs/turn-trail')
  expect(neighbors('Turn trail').next.href).toBe('/docs/action-feedback')
  expect(neighbors('Action feedback').next.href).toBe('/docs/confirm-action')
  expect(neighbors('Confirm action').next).toBeUndefined()
})

it('includes the shape, size and variant examples only on Button', () => {
  expect(headings('Button').slice(4, 7)).toEqual(['Variants', 'Shapes', 'Sizes'])
  expect(headings('Menu')).not.toContain('Shapes')
  expect(headings('Composer')).not.toContain('Shapes')
})
