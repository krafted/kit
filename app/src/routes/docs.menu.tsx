import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/menu')({
  component: () => <PrimitivePage name="menu" />,
  head: () => ({ meta: [{ title: 'Menu — Kit' }] }),
})
