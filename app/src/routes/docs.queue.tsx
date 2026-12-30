import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/queue')({
  component: () => <PrimitivePage name="queue" />,
  head: () => ({ meta: [{ title: 'Queue — Kit' }] }),
})
