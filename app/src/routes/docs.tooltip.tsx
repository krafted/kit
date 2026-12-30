import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/tooltip')({
  component: () => <PrimitivePage name="tooltip" />,
  head: () => ({ meta: [{ title: 'Tooltip — Kit' }] }),
})
