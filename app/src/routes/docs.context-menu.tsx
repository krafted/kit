import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/context-menu')({
  component: () => <PrimitivePage name="context-menu" />,
  head: () => ({ meta: [{ title: 'Context menu — Kit' }] }),
})
