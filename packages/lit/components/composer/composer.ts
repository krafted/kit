import { html, nothing } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { actionAttributes, submitOnEnter } from '@agentkit/core/keyboard'
import '@agentkit/core/composer.css'

export interface ComposerProps {
  label?: string
  addon?: unknown
  tools?: unknown
  input?: {
    label?: string
    descriptionId?: string
    placeholder?: string
    disabled?: boolean
    onInput?: (event: Event) => void
    onKeyDown?: (event: KeyboardEvent) => void
  }
  action?: { label?: string; icon?: unknown; disabled?: boolean; descriptionId?: string }
  onSubmit: (event: SubmitEvent) => void
  onStop?: () => void
}

export function composer({ label, addon, input, tools, action, onStop, onSubmit }: ComposerProps) {
  return html`<form class="ak-composer" aria-label=${label ?? 'Composer'} @submit=${onSubmit}>
    <div class="ak-addon">${addon}</div>
    <div class="ak-box">
      ${field(input)}
      <div class="ak-bar">${tools}${button(action, onStop)}</div>
    </div>
  </form>`
}
function field(options: ComposerProps['input'] = {}) {
  const input = { label: 'Message', placeholder: 'Send a message...', onInput: nothing, ...options }
  return html`<textarea
    aria-label=${input.label}
    name="message"
    aria-describedby=${ifDefined(input.descriptionId)}
    placeholder=${input.placeholder}
    ?disabled=${input.disabled}
    @input=${input.onInput}
    @keydown=${(event: KeyboardEvent) => {
      input.onKeyDown?.(event)
      submitOnEnter(event)
    }}
  ></textarea>`
}
function button(options: ComposerProps['action'], onStop?: () => void) {
  const attrs = actionAttributes(!!onStop)
  const action = { label: attrs['aria-label'], icon: glyph(!!onStop), ...options }
  return html`<button
    class="ak-action"
    aria-label=${action.label}
    aria-describedby=${ifDefined(action.descriptionId)}
    ?disabled=${action.disabled}
    @click=${onStop ?? nothing}
    type=${attrs.type}
  >
    ${action.icon}
  </button>`
}
function glyph(stop: boolean) {
  return html`<svg aria-hidden="true" viewBox="0 0 16 16">
    ${stop ? html`<rect x="2.5" y="2.5" width="11" height="11" rx="1.4" fill="currentColor" />` : html`<path d="M8 14V2m-5 5 5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />`}
  </svg>`
}
