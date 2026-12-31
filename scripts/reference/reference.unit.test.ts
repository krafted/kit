import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import type { Part } from '../../app/src/components/docs/components/api/fields'
import { initial } from '../../app/src/components/docs/components/api/fields'
import manifest from '../../packages/react/package.json'

const catalog: Record<string, Record<string, Part[]>> = JSON.parse(
  readFileSync('app/generated/api.json', 'utf8'),
)
const frameworks = ['react', 'vue', 'svelte', 'solid', 'lit', 'remix']

it.each(Object.keys(manifest.exports))('documents every %s part across adapters', (key) => {
  const group = catalog[key.slice(2)]
  const ids = group.react.map((p) => p.id)
  expect(ids.length).toBeGreaterThan(0)
  expect(new Set(ids).size).toBe(ids.length)
  for (const fw of frameworks) {
    expect(group[fw].map((p) => p.id)).toEqual(ids)
    group[fw].forEach(validate)
  }
  group.types.forEach(validate)
})
function validate(part: Part) {
  const fields = part.fields.map((f) => f.name)
  expect(new Set(fields).size).toBe(fields.length)
  for (const f of part.fields) {
    expect(f.type).not.toMatch(/import\(|^(any|never|undefined)$/)
    expect(f.type).toBeTruthy()
  }
}

function member(slug: string, framework: string, id: string, key: string) {
  const part = catalog[slug][framework].find((p) => p.id === id)!
  const field = part.fields.find((f) => f.name === key)!
  return { type: field.type, initial: initial({ slug, framework, part }, field) }
}
it('distinguishes event payloads, slots, callbacks and required props', () => {
  expect(member('tabs', 'lit', 'Root', '@order-change').type).toBe('CustomEvent<string[]>')
  expect(member('command', 'vue', 'Command', '#icon').type).toContain('CommandItem')
  expect(member('selection-group', 'solid', 'Action', 'onClick').type).toContain('text: string')
  expect(member('command', 'svelte', 'Command', 'icon').type).toContain('Snippet')
  expect(member('turn-trail', 'remix', 'Root', 'viewportId').initial).toBe('Required')
  expect(member('button', 'react', 'Button', 'asChild').initial).toBe('false')
})
it('covers nested item shapes and context-dependent defaults', () => {
  expect(member('command', 'types', 'CommandItem', 'children').type).toContain('CommandItem')
  expect(member('questionnaire', 'types', 'Question', 'freeform').initial).toBe('true')
  expect(member('selection-group', 'react', 'Action', 'variant').initial).toBe('ghost')
  expect(member('composer', 'lit', 'Root', 'glow').initial).toBe('true')
})
