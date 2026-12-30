import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/lightbox')({
  component: () => <PrimitivePage name="lightbox" />,
  head: () => ({ meta: [{ title: 'Lightbox — Kit' }] }),
})
