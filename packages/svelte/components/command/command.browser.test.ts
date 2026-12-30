import { commandTests } from '../../../core/lib/command-contract'
import { Command } from './command'
import { mount, unmount } from 'svelte'
commandTests((host, options) => {
  const view = mount(Command, { target: host, props: options })
  return () => {
    void unmount(view)
  }
})
