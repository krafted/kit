import { it, expect } from 'vitest'
import { validTitle } from './title'
it.each([
  ['feat: add composer', true],
  ['fix(lit)!: remove option', true],
  ['wip', false],
  ['chore: ', false],
] as const)('validates %s', (title, expected) => expect(validTitle(title)).toBe(expected))
