import { mount, unmount } from 'svelte'
import { tabsTests } from '../../../core/lib/tabs-contract'
import Fixture from './Fixture.test.svelte'
tabsTests((target, change, close) => {
  const view = mount(Fixture, { target, props: { change, close } })
  return () => {
    void unmount(view)
  }
})
