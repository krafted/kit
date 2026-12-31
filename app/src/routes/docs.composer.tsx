import { ExampleFramework } from '../components/docs/examples/Example'
import { createFileRoute } from '@tanstack/react-router'
import { Instructions } from '../components/Install'
import { Library, Pagination, Contents, Title } from '../components/docs/Navigation'
import { Reference } from '../components/docs/Reference'
import { Preview } from '../components/docs/Preview'
import { useFramework } from '../lib/preferences'
export const Route = createFileRoute('/docs/composer')({
  component: Docs,
  head: () => ({ meta: [{ title: 'Composer — Kit' }] }),
})
function Docs() {
  const [fw] = useFramework()
  return (
    <main className="wrap docs">
      <Library />
      <article>
        <Title />
        <p className="lead">A message input with a toolbar, a send button and an optional queue.</p>
        <ExampleFramework value={fw.id}>
          <Preview fw={fw} />
        </ExampleFramework>
        <Instructions fw={fw} />
        <Reference />
        <Pagination />
      </article>
      <Contents />
    </main>
  )
}
