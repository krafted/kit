import { composerTests } from '../../../core/lib/contract'
import { createApp, h } from 'vue'
import Composer from './composer.vue'
composerTests((el, { addon, ...props }) => {
  const app = createApp(() =>
    h(Composer, { ...props, input: { 'aria-label': 'Prompt' } }, { addon: () => addon }),
  )
  app.mount(el)
  return () => app.unmount()
})
