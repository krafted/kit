import { mount, unmount } from 'svelte'
import { trailTests } from '../../../core/lib/trail-contract'
import Fixture from './Fixture.test.svelte'
trailTests((target, values, select) => {
  const view = mount(Fixture, { target, props: { values, select } })
  return () => {
    void unmount(view)
  }
})
