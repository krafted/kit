import { mount, unmount } from 'svelte'
import { primitiveTests } from '../../../core/lib/primitive-contract'
import Fixture from './Fixture.test.svelte'
primitiveTests((target, choose) => {
  const view = mount(Fixture, { target, props: { choose } })
  return () => {
    void unmount(view)
  }
})
