import { composerTests } from '../../../core/lib/contract'
import { createApp, h } from 'vue'
import { Composer } from './composer'
composerTests((el, { addon, disabled, ...props }) => {
  const app = createApp(() =>
    h(Composer.Root, { ...props, glowColor: '#f04291' }, () => [
      h(Composer.Addon, null, () => addon),
      h(Composer.Box, null, () => [
        h(Composer.Input, { 'aria-label': 'Prompt' }),
        h(Composer.Toolbar, null, () => h(Composer.Action, { disabled })),
      ]),
    ]),
  )
  app.mount(el)
  return () => app.unmount()
})
