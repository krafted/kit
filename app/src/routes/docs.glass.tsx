import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/glass')({
  component: () => <PrimitivePage name="glass" />,
  head: () => ({ meta: [{ title: 'Glass — Kit' }] }),
})
