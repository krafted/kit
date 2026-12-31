import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/toggle')({
  component: () => <PrimitivePage name="toggle" />,
  head: () => ({ meta: [{ title: 'Toggle — Kit' }] }),
})
