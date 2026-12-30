import { commandTests } from '../../../core/lib/command-contract'
import { Command } from './command'
import { render } from 'solid-js/web'
commandTests((host, options) => {
  return render(() => <Command {...options} />, host)
})
