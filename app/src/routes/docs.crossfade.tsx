import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/crossfade')({
  component: () => <PrimitivePage name="crossfade" />,
  head: () => ({ meta: [{ title: 'Crossfade — Kit' }] }),
})
