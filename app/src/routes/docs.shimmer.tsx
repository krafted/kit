import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/shimmer')({
  component: () => <PrimitivePage name="shimmer" />,
  head: () => ({ meta: [{ title: 'Shimmer — Kit' }] }),
})
