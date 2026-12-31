import { use } from 'react'
import { codeEdges } from '../lib/code-edges'
import { Theme } from '../lib/theme'
import { File } from '@pierre/diffs/react'
import snippets from '../../generated/snippets.json'
import { options, snippetFile } from '../lib/snippets'

const blocks: Record<string, string> = snippets.blocks
type Props = {
  live?: boolean
  name: string
  contents: string
  numbered?: boolean
  markup?: string
  wrap?: boolean
}

export function ReadableCode({ name, contents, numbered, markup, live, wrap = name === 'quick.sh' }: Props) {
  const theme = use(Theme)
  const body = live ? undefined : rendered(name, contents, markup)
  return (
    <div className="code-viewport">
      <File
        file={snippetFile(name, contents)}
        options={{ ...options(numbered, wrap, theme), onPostRender: codeEdges }}
        prerenderedHTML={body}
      />
    </div>
  )
}

function rendered(name: string, contents: string, markup?: string) {
  return snippets.styles + (markup ?? example(name, contents))
}
function example(name: string, contents: string) {
  const body = blocks[name + '\n' + contents]
  assertRendered(body, name)
  return body
}

function assertRendered(body: string, name: string) {
  if (!body) throw new Error('Missing prerendered example for ' + name)
}
