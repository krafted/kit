import { createFileRoute } from '@tanstack/react-router'
import { PrimitivePage } from '../components/docs/PrimitivePage'
export const Route = createFileRoute('/docs/questionnaire')({
  component: () => <PrimitivePage name="questionnaire" />,
  head: () => ({ meta: [{ title: 'Questionnaire — Kit' }] }),
})
