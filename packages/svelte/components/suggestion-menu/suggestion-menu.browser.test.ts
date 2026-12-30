import { items, suggestionTests } from '../../../core/lib/suggestion-contract'
import { mount, unmount } from 'svelte'
import Fixture from './Fixture.test.svelte'
suggestionTests((target) => {
  const view = mount(Fixture, { target, props: { items } })
  return () => {
    void unmount(view)
  }
})
