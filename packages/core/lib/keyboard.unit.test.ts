import { expect, it } from 'vitest'
import { isSubmitKey } from './keyboard'
it.each([
  ['Enter', false, false, true],
  ['Enter', true, false, false],
  ['Enter', false, true, false],
  ['Escape', false, false, false],
] as const)('key %s, shift %s, IME %s', (key, shiftKey, isComposing, expected) => {
  expect(isSubmitKey({ key, shiftKey, isComposing })).toBe(expected)
})
