import { mount as start, unmount, flushSync } from 'svelte'
import Example from './Example.svelte'
export function mount(host) {
  const app = start(Example, { target: host })
  return { update: (tree) => flushSync(() => app.update(tree)), destroy: () => unmount(app) }
}
