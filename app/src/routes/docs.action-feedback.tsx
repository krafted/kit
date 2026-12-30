import { createFileRoute } from '@tanstack/react-router'
import { UtilityPage } from '../components/docs/UtilityPage'
export const Route = createFileRoute('/docs/action-feedback')({
  component: () => <UtilityPage name="action-feedback" />,
  head: () => ({ meta: [{ title: 'Action feedback — Kit' }] }),
})
