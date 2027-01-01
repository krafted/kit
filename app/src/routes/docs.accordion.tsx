import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/accordion')({
  component: () => <PrimitivePage name="accordion" />,
  head: () => ({ meta: [{ title: 'Accordion — Kit' }] }),
})
