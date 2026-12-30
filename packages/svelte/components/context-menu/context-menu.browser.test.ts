import { mount, unmount } from 'svelte'
import { contextMenuTests } from '../../../core/lib/context-menu-contract'
import Fixture from './Fixture.test.svelte'
contextMenuTests((target, choose) => {
  const view = mount(Fixture, { target, props: { choose } })
  return () => {
    void unmount(view)
  }
})
