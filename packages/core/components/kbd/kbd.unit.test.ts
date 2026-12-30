import { expect, it } from 'vitest'
import { ArrowUp } from 'lucide'
import { keycaps } from './kbd'
it('normalizes key names and preserves literal keys', () => {
  const keys = keycaps({ keys: ['⌘', 'Shift', 'K'] })
  expect(keys.map((k) => k.label)).toEqual(['command', 'shift', 'K'])
  expect(keys[0].mask).toContain('svg')
  expect(keys[2].mask).toBeUndefined()
})
it('supports replacing and disabling glyphs', () => {
  const [command, enter] = keycaps({ keys: ['cmd', 'Enter'], icons: { command: null, enter: ArrowUp } })
  expect(command.mask).toBeUndefined()
  expect(enter.mask).toEqual(keycaps({ keys: ['ArrowUp'] })[0].mask)
})
