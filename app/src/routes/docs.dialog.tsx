import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/dialog')({
  component: () => <PrimitivePage name="dialog" />,
  head: () => ({ meta: [{ title: 'Dialog — Kit' }] }),
})
