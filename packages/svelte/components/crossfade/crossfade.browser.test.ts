import { crossfadeTests } from '../../../core/lib/crossfade-contract'
import { mount, unmount } from 'svelte'
import Fixture from './Fixture.test.svelte'
crossfadeTests((host) => {
  const app = mount(Fixture, { target: host })
  return {
    set: app.set,
    dispose: () => {
      void unmount(app)
    },
  }
})
