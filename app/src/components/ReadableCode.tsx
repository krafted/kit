import { use } from 'react'
import { codeEdges } from '../lib/code-edges'
import { Theme } from '../lib/theme'
import { File } from '@pierre/diffs/react'
import snippets from '../../generated/snippets.json'
import { options, snippetFile } from '../lib/snippets'

const blocks: Record<string, string> = snippets.blocks
type Props = { name: string; contents: string; numbered?: boolean; markup?: string; wrap?: boolean }

export function ReadableCode({ name, contents, numbered, markup, wrap = name === 'quick.sh' }: Props) {
  const theme = use(Theme)
  const body = markup ?? example(name, contents)
  return (
    <File
      file={snippetFile(name, contents)}
      options={{ ...options(numbered, wrap, theme), onPostRender: codeEdges }}
      prerenderedHTML={snippets.styles + body}
    />
  )
}

function example(name: string, contents: string) {
  const body = blocks[name + '\n' + contents]
  assertRendered(body, name)
  return body
}

function assertRendered(body: string, name: string) {
  if (!body) throw new Error('Missing prerendered example for ' + name)
}
