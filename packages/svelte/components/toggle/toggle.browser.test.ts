import { toggleTests } from '../../../core/lib/toggle-contract'
import { Toggle } from './toggle'
import { mount, unmount } from 'svelte'
toggleTests((host) => {
  const view = mount(Toggle, { target: host, props: { 'aria-label': 'Alerts', name: 'alerts' } })
  return () => {
    void unmount(view)
  }
})
