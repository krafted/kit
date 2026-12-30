import { mount, unmount } from 'svelte'
import { composerTests } from '../../../core/lib/contract'
import Fixture from './Fixture.test.svelte'
composerTests((target, options) => {
  const view = mount(Fixture, { target, props: { options } })
  return () => {
    void unmount(view)
  }
})
