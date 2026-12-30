import { mount, unmount } from 'svelte'
import { truncateTests } from '../../../core/lib/truncate-contract'
import Fixture from './Fixture.test.svelte'
truncateTests((target, text, options) => {
  const view = mount(Fixture, { target, props: { text, ...options } })
  return () => {
    void unmount(view)
  }
})
