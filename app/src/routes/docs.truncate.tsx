import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/truncate')({
  component: () => <PrimitivePage name="truncate" />,
  head: () => ({ meta: [{ title: 'Truncate — Kit' }] }),
})
