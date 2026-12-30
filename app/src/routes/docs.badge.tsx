import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/badge')({
  component: () => <PrimitivePage name="badge" />,
  head: () => ({ meta: [{ title: 'Badge — Kit' }] }),
})
