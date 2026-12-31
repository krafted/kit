import { primitiveExample } from '../lib/primitives'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { ReadableCode } from './ReadableCode'
import { frameworks } from '../lib/frameworks'
import { exampleFilename, installCommand, imports, usage } from '../lib/snippets'

it.each(frameworks)('ships highlighted $name code in declarative shadow DOM', (fw) => {
  const examples = [
    { name: 'quick.sh', contents: installCommand(fw, 'all') },
    { name: exampleFilename('composer', fw), contents: fw.example, numbered: true },
    { name: exampleFilename('composer', fw), contents: imports(fw) },
    { name: exampleFilename('composer', fw), contents: usage(fw) },
  ]
  for (const example of examples) {
    const html = renderToStaticMarkup(createElement(ReadableCode, example))
    expect(html).toContain('<template shadowrootmode="open">')
    expect(html).toContain('<code data-code')
    const code = html.slice(html.indexOf('<code data-code'))
    expect(code).toMatch(/--diffs-token-dark:#[a-f0-9]+/i)
    expect(code).toMatch(/--diffs-token-light:#[a-f0-9]+/i)
    expect(html).not.toContain('plain-code')
  }
})

it('distinguishes script, template and Lit tokens in the rendered Tabs examples', () => {
  for (const fw of frameworks.filter((f) => ['lit', 'vue', 'svelte'].includes(f.id))) {
    const [header, body] = primitiveExample('tabs', fw)
    for (const contents of [header, body]) {
      const html = renderToStaticMarkup(
        createElement(ReadableCode, { name: exampleFilename('tabs', fw), contents }),
      )
      const code = html.slice(html.indexOf('<code data-code'))
      expect(new Set(code.match(/--diffs-token-dark:#[a-f0-9]+/gi)).size).toBeGreaterThanOrEqual(4)
      expect(new Set(code.match(/--diffs-token-light:#[a-f0-9]+/gi)).size).toBeGreaterThanOrEqual(3)
    }
  }
})

it('names examples after their subject and framework', () => {
  expect(frameworks.map((fw) => exampleFilename('segmented-control', fw))).toEqual([
    'SegmentedControlExample.tsx',
    'SegmentedControlExample.vue',
    'SegmentedControlExample.tsx',
    'segmented-control-example.ts',
    'SegmentedControlExample.svelte',
    'SegmentedControlExample.tsx',
  ])
  expect(exampleFilename('filter-and-sort')).toBe('filter-and-sort-example.ts')
})
