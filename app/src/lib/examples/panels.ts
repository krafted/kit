import type { Example } from './native'
export const questions = [
  ['Who can view a project?', 'Only people you invite can open a private project.'],
  ['Can I share a preview?', 'Create a view-only link from the Share menu. You can revoke it at any time.'],
  ['Where are revisions saved?', 'Open the project history to view or restore an earlier version.'],
] as const
export function accordion(e: Example) {
  return e.tag(
    'Accordion.Root',
    { mode: e.options.Mode },
    ...questions.map(([label, answer]) => e.tag('Accordion.Item', { label }, answer)),
  )
}
export function dialog(e: Example) {
  const t = e.tag
  return t(
    'Dialog.Root',
    {
      size: e.options.Size,
      material: e.options.Material,
      scaleSheet: e.options['Sheet scale'] === 'on',
      scaleBackground: e.options['Page scale'] === 'on',
      presentation: e.options.Presentation,
      closeOnOutsideClick: e.options.Outside === 'close',
    },
    t('Dialog.Trigger', {}, 'Project access'),
    t(
      'Dialog.Content',
      {},
      t('Dialog.Title', {}, 'Project access'),
      t(
        'Dialog.Description',
        {},
        'Only invited teammates can open this project. Anyone with a preview link can view the latest version.',
      ),
      t('Dialog.Close', {}, 'Got it'),
    ),
  )
}
