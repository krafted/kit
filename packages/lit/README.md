# Kit for Lit

Import a component module once. It registers the element and its parts, including the components it uses. You can then use its tags in HTML, a Lit template, or with `document.createElement`. Each module augments TypeScript's `HTMLElementTagNameMap`.

```ts
import { LitElement, html } from 'lit'
import '@/components/composer/composer'

class ChatInput extends LitElement {
  static properties = { working: { state: true } }
  declare working: boolean

  createRenderRoot() {
    return this
  }

  send(event: SubmitEvent) {
    event.preventDefault()
    const form = event.target as HTMLFormElement
    console.log(new FormData(form).get('message'))
    this.working = true
  }

  render() {
    return html`
      <kit-composer
        size="compact"
        ?working=${this.working}
        @submit=${this.send}
        @stop=${() => (this.working = false)}
      >
        <kit-composer-box>
          <kit-composer-input label="Prompt"></kit-composer-input>
          <kit-composer-toolbar>
            <kit-composer-action></kit-composer-action>
          </kit-composer-toolbar>
        </kit-composer-box>
      </kit-composer>
    `
  }
}

customElements.define('chat-input', ChatInput)
```

Place `<chat-input></chat-input>` on the page. In the workspace, use `import '@kit/lit/composer'` in place of the registry import.

## Composition and styling

Structural elements expose native slots. Controls that require native form ownership, measurement or ARIA references use light DOM. The shared CSS imports apply at document scope. The example renders into the host so the styles reach the controls. If your app uses a separate shadow root, include Kit's styles in that root as well.

Use `label` and `description-id` for accessible names and descriptions on wrapped controls. Pass booleans with `?disabled=${locked}` and objects with property bindings such as `.items=${commands}`. For the Composer glow, use `.glow=${false}` to override the default. Set `working` on the composer to switch the action to Stop.

## Migrating from template helpers

Replace named helper imports with side-effect imports. Replace calls such as `Button({ variant: 'outline' }, 'Send')` with `<kit-button variant="outline">Send</kit-button>`. Nest child elements directly. Events bubble and custom events expose their payload in `event.detail`.

| Element                                         | Events                                                                        |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `kit-button`, `kit-menu-item`, `kit-tabs-close` | Native `click`                                                                |
| `kit-composer`                                  | Native `submit` from the form, `stop` from the action                         |
| `kit-command`                                   | `command-select` (item), `dismiss`                                            |
| `kit-questionnaire`                             | `answers-submit` (answers), `page-change` (index), `dismiss` when dismissible |
| `kit-tabs`, `kit-segmented-control`             | `value-change` (value)                                                        |
| `kit-selection-action`                          | `selection-action` (selected text)                                            |
| `kit-turn-trail`                                | `turn-select` (turn ID)                                                       |

For a controlled selection, bind `.value` and update it in the event listener. For an initial selection only, use `default-value`.
