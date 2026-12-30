import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/button')({
  component: () => <PrimitivePage name="button" />,
  head: () => ({ meta: [{ title: 'Button — Kit' }] }),
})
