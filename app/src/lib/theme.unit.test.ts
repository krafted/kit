import { expect, it } from 'vitest'
import { isLight, themeScript } from './theme'

it.each([
  [null, true, true],
  [null, false, false],
  ['light', false, true],
  ['dark', true, false],
  ['invalid', true, true],
] as const)('agrees before and after hydration for %s with system light %s', (saved, system, expected) => {
  const root = { dataset: { light: '' } }
  const init = new Function('document', 'localStorage', 'matchMedia', themeScript)
  init({ documentElement: root }, { getItem: () => saved }, () => ({ matches: system }))
  expect(root.dataset.light).toBe(String(expected))
  expect(isLight(saved, system)).toBe(expected)
})
