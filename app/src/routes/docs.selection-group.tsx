import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/selection-group')({
  component: () => <PrimitivePage name="selection-group" />,
  head: () => ({ meta: [{ title: 'Selection group — Kit' }] }),
})
