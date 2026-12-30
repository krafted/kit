import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Instructions } from '../components/Install'
import { Library, Pagination, Contents, Title } from '../components/docs/Navigation'
import { Reference } from '../components/docs/Reference'
import { Preview } from '../components/docs/Preview'
import { frameworks } from '../lib/frameworks'
export const Route = createFileRoute('/docs/composer')({
  component: Docs,
  head: () => ({ meta: [{ title: 'Composer — Kit' }] }),
})
function Docs() {
  const [fw, set] = useState(frameworks[0])
  return (
    <main className="wrap docs">
      <Library />
      <article>
        <Title />
        <p className="lead">A message input with a toolbar, a send button and an optional queue.</p>
        <Preview fw={fw} set={set} />
        <Instructions fw={fw} />
        <Reference />
        <Pagination />
      </article>
      <Contents />
    </main>
  )
}
