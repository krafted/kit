import { items, suggestionTests } from '../../../core/lib/suggestion-contract'
import { SuggestionMenu } from './suggestion-menu'
import { Composer } from '../composer/composer'
import { createApp, h } from 'vue'
suggestionTests((host) => {
  const app = createApp(() =>
    h(Composer.Root, null, () => [
      h(Composer.Addon, null, () => h(SuggestionMenu, { items })),
      h(Composer.Box, null, () => h(Composer.Input)),
    ]),
  )
  app.mount(host)
  return () => app.unmount()
})
