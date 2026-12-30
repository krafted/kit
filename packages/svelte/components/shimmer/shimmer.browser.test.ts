import { mount, unmount } from 'svelte'
import { shimmerTests } from '../../../core/lib/shimmer-contract'
import Fixture from './Fixture.test.svelte'
shimmerTests((target, text, truncate) => {
  const view = mount(Fixture, { target, props: { text, truncate } })
  return () => {
    void unmount(view)
  }
})
