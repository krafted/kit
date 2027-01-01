import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/slider')({
  component: () => <PrimitivePage name="slider" />,
  head: () => ({ meta: [{ title: 'Slider — Kit' }] }),
})
