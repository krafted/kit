import { tooltipTests } from '../../../core/lib/tooltip-contract'
import { mount, unmount } from 'svelte'
import Fixture from './Fixture.test.svelte'
tooltipTests((host) => {
  const view = mount(Fixture, { target: host })
  return () => {
    void unmount(view)
  }
})
