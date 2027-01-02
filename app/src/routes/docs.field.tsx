import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/field')({
  component: () => <PrimitivePage name="field" />,
  head: () => ({ meta: [{ title: 'Field — Kit' }] }),
})
