import { createFileRoute } from '@tanstack/react-router'
import { ThemeGuide } from '../components/docs/ThemeGuide'
export const Route = createFileRoute('/docs/theme')({
  component: ThemeGuide,
  head: () => ({ meta: [{ title: 'Theme — Kit' }] }),
})
