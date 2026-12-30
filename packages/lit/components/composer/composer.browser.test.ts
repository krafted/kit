import { composerTests } from '../../../core/lib/contract'
import './composer'
import { html, render, nothing } from 'lit'
composerTests((host, { addon, disabled, size, glow, onSubmit, onStop }) => {
  render(
    html`<kit-composer .size=${size} .glow=${glow} ?working=${!!onStop} @submit=${onSubmit} @stop=${onStop}>
      <kit-composer-addon>${addon}</kit-composer-addon>
      <kit-composer-box>
        <kit-composer-input label="Prompt"></kit-composer-input>
        <kit-composer-toolbar
          ><kit-composer-action ?disabled=${disabled}></kit-composer-action
        ></kit-composer-toolbar> </kit-composer-box
    ></kit-composer>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
