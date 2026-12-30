import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/turn-trail')({
  component: () => <PrimitivePage name="turn-trail" />,
  head: () => ({ meta: [{ title: 'Turn trail — Kit' }] }),
})
