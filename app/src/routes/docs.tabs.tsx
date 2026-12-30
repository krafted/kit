import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/tabs')({
  component: () => <PrimitivePage name="tabs" />,
  head: () => ({ meta: [{ title: 'Tabs — Kit' }] }),
})
