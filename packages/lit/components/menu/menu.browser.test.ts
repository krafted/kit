import { primitiveTests } from '../../../core/lib/primitive-contract'
import './menu'
import { html, render, nothing } from 'lit'
primitiveTests((host, choose) => {
  render(
    html`<kit-button shape="circle" variant="outline">A</kit-button>
      <kit-button shape="circle" variant="outline" href="#hello">B</kit-button>
      <kit-button disabled>C</kit-button><kit-button href="#hello" disabled>D</kit-button>
      <kit-button loading variant="destructive" @click=${choose}>Delete</kit-button>
      <kit-button loading href="#hello" @click=${choose}>Open</kit-button>
      <kit-menu>
        <kit-menu-trigger variant="outline" size="sm" shape="pill">Options</kit-menu-trigger>
        <kit-menu-content>
          <kit-menu-item><kit-menu-icon></kit-menu-icon>One</kit-menu-item>
          <kit-menu-item disabled>Two</kit-menu-item>
          <kit-menu-separator></kit-menu-separator>
          <kit-menu-radio-item intent="destructive" checked @click=${choose}>Three</kit-menu-radio-item>
        </kit-menu-content></kit-menu
      >`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
