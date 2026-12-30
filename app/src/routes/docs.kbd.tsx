import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/kbd')({
  component: () => <PrimitivePage name="kbd" />,
  head: () => ({ meta: [{ title: 'Kbd — Kit' }] }),
})
