import { createFileRoute } from '@tanstack/react-router'
import { UtilityPage } from '../components/docs/UtilityPage'
export const Route = createFileRoute('/docs/filter-and-sort')({
  component: () => <UtilityPage name="filter-and-sort" />,
  head: () => ({ meta: [{ title: 'Filter and sort — Kit' }] }),
})
