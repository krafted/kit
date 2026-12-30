import { commandTests } from '../../../core/lib/command-contract'
import './command'
import { html, render, nothing } from 'lit'
commandTests((host, options) => {
  render(
    html`<kit-command
      .items=${options.items}
      .search=${options.search}
      @command-select=${(e: CustomEvent) => options.onSelect?.(e.detail)}
      @dismiss=${options.onDismiss}
    ></kit-command>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
