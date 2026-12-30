import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/segmented-control')({
  component: () => <PrimitivePage name="segmented-control" />,
  head: () => ({ meta: [{ title: 'Segmented control — Kit' }] }),
})
