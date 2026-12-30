import { File } from '@pierre/diffs/react'
import snippets from '../../generated/snippets.json'
import { options } from '../lib/snippets'

const blocks: Record<string, string> = snippets.blocks
type Props = { name: string; contents: string; numbered?: boolean; markup?: string }

export function ReadableCode({ name, contents, numbered, markup }: Props) {
  const body = markup ?? example(name, contents)
  return (
    <File
      file={{ name, contents }}
      options={options(numbered, name === 'quick.sh')}
      prerenderedHTML={snippets.styles + body}
    />
  )
}

function example(name: string, contents: string) {
  // Only substitute a validated hex color into the pre-highlighted preview.
  const color = contents.match(/#[0-9a-f]{6}\b/i)?.[0] || '#629fff'
  const body = blocks[name + '\n' + contents.replace(color, '#629fff')]
  assertRendered(body, name)
  return body.replace('#629fff', color)
}

function assertRendered(body: string, name: string) {
  if (!body) throw new Error('Missing prerendered example for ' + name)
}
