import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/popover')({
  component: () => <PrimitivePage name="popover" />,
  head: () => ({ meta: [{ title: 'Popover — Kit' }] }),
})
