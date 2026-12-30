import { mount, unmount } from 'svelte'
import { truncateTests } from '../../../core/lib/truncate-contract'
import Fixture from './Fixture.test.svelte'
truncateTests((target, text) => {
  const view = mount(Fixture, { target, props: { text } })
  return () => {
    void unmount(view)
  }
})
