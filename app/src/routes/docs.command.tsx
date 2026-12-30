import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/command')({
  component: () => <PrimitivePage name="command" />,
  head: () => ({ meta: [{ title: 'Command — Kit' }] }),
})
