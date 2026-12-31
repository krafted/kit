import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/highlight')({
  component: () => <PrimitivePage name="highlight" />,
  head: () => ({ meta: [{ title: 'Highlight — Kit' }] }),
})
