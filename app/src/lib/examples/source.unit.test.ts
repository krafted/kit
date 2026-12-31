import { expect, it } from 'vitest'
import { compile } from 'svelte/compiler'
import { parse, compileScript } from 'vue/compiler-sfc'
import ts from 'typescript'
import { primitives } from '../primitives'
import { source } from './source'

function verify(framework: string, value: string) {
  if (framework === 'svelte') return compile(value, { filename: 'Demo.svelte' })
  if (framework === 'vue') {
    const { descriptor, errors } = parse(value, { filename: 'Demo.vue' })
    expect(errors).toEqual([])
    return compileScript(descriptor, { id: 'demo', inlineTemplate: true })
  }
  const result = ts.transpileModule(value, {
    fileName: 'Demo.tsx',
    compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext },
    reportDiagnostics: true,
  })
  expect(result.diagnostics).toEqual([])
}

it.each(['react', 'solid', 'remix', 'vue', 'lit', 'svelte'])(
  'generates parseable %s examples with live controls',
  (framework) => {
    for (const name of primitives) verify(framework, source(name, framework, {}))
    const composer = source('composer', framework, { Attachments: 'on', Size: 'compact' })
    expect(composer).toContain('size="compact"')
    expect(composer).toContain('lake.jpg')
    expect(composer).toContain('hills.jpg')
    expect(composer).not.toContain('flower.mp4')
    verify(framework, composer)
    verify(framework, source('questionnaire', framework, { Layout: 'composer' }))
    expect(source('tabs', framework, { Style: 'underline' })).toContain('variant="underline"')
  },
)
