import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/toolbar')({
  component: () => <PrimitivePage name="toolbar" />,
  head: () => ({ meta: [{ title: 'Toolbar — Kit' }] }),
})
