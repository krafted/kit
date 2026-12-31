import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/table')({
  component: () => <PrimitivePage name="table" />,
  head: () => ({ meta: [{ title: 'Table — Kit' }] }),
})
