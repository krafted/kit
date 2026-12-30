import { contextMenuTests } from '../../../core/lib/context-menu-contract'
import './context-menu'
import { html, render, nothing } from 'lit'
contextMenuTests((host, choose) => {
  render(
    html`<kit-context-menu>
      <kit-context-menu-trigger>Project</kit-context-menu-trigger>
      <kit-menu-content><kit-menu-item @click=${choose}>Copy</kit-menu-item></kit-menu-content>
    </kit-context-menu>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
