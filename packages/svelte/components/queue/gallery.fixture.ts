import { mount, unmount } from 'svelte'
import Gallery from './Gallery.test.svelte'
import type { Move } from '../../../core/lib/gallery-fixture'
export function mountGallery(host: HTMLElement, move: Move) {
  const view = mount(Gallery, { target: host, props: { move } })
  return () => {
    void unmount(view)
  }
}
