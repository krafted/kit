import { segmentTests } from '../../../core/lib/segmented-control-contract'
import { mount, unmount } from 'svelte'
import Fixture from './Fixture.test.svelte'
segmentTests((host, change) => {
  const view = mount(Fixture, { target: host, props: { change } })
  return () => {
    void unmount(view)
  }
})
