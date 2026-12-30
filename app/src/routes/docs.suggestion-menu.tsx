import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/suggestion-menu')({
  component: () => <PrimitivePage name="suggestion-menu" />,
  head: () => ({ meta: [{ title: 'Suggestion menu — Kit' }] }),
})
