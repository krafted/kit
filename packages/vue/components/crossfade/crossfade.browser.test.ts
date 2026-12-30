import { Crossfade } from './crossfade'
import { crossfadeTests } from '../../../core/lib/crossfade-contract'
import { createApp, h, ref } from 'vue'
crossfadeTests((host) => {
  const label = ref('Ready')
  const app = createApp(() => h(Crossfade, { duration: 600 }, () => label.value))
  app.mount(host)
  return {
    set(text) {
      label.value = text
    },
    dispose: () => app.unmount(),
  }
})
