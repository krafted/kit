import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { ReadableCode } from './ReadableCode'
import { frameworks } from '../lib/frameworks'
import { installCommand, imports, usage } from '../lib/snippets'

it.each(frameworks)('ships highlighted $name code in declarative shadow DOM', (fw) => {
  const examples = [
    { name: 'quick.sh', contents: installCommand(fw) },
    { name: fw.filename, contents: fw.example, numbered: true },
    { name: fw.filename, contents: imports(fw) },
    { name: fw.filename, contents: usage(fw) },
  ]
  for (const example of examples) {
    const html = renderToStaticMarkup(createElement(ReadableCode, example))
    expect(html).toContain('<template shadowrootmode="open">')
    expect(html).toContain('<code data-code')
    expect(html).toContain('<span style="color:')
    expect(html).not.toContain('plain-code')
  }
})
