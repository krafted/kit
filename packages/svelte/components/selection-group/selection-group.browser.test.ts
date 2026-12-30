import { mount, unmount } from 'svelte'
import { selectionTests } from '../../../core/lib/selection-contract'
import Fixture from './Fixture.test.svelte'
selectionTests((target, action) => {
  const view = mount(Fixture, { target, props: { action } })
  return () => {
    void unmount(view)
  }
})
