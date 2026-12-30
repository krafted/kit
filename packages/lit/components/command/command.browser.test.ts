import { commandTests } from '../../../core/lib/command-contract'
import { Command } from './command'
import { render, nothing } from 'lit'
commandTests((host, options) => {
  render(Command(options), host)
  return () => {
    render(nothing, host)
  }
})
