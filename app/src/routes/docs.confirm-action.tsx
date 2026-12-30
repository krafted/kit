import { createFileRoute } from '@tanstack/react-router'
import { UtilityPage } from '../components/docs/UtilityPage'
export const Route = createFileRoute('/docs/confirm-action')({
  component: () => <UtilityPage name="confirm-action" />,
  head: () => ({ meta: [{ title: 'Confirm Action — Kit' }] }),
})
