import { ref } from 'lit/directives/ref.js'
import { html, nothing } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { actionAttributes, submitOnEnter } from '@agentkit/core/keyboard'
import { observeLayout } from '@agentkit/core/layout'
import '@agentkit/core/composer.css'

import { styleMap } from 'lit/directives/style-map.js'
export interface ComposerProps {
  label?: string
  glowColor?: string
  variant?: 'default' | 'compact'
  onSubmit: (event: SubmitEvent) => void
}
export interface InputOptions {
  label?: string
  descriptionId?: string
  placeholder?: string
  disabled?: boolean
  name?: string
  onInput?: (event: Event) => void
  onKeyDown?: (event: KeyboardEvent) => void
}
interface ActionOptions {
  label?: string
  disabled?: boolean
  descriptionId?: string
  onStop?: () => void
}
function Root({ label, glowColor, variant, onSubmit }: ComposerProps, ...children: unknown[]) {
  let dispose: (() => void) | undefined
  function connect(node?: Element) {
    dispose?.()
    if (node) dispose = observeLayout(node)
  }
  return html`<form
    ${ref(connect)}
    class="ak-composer"
    data-variant=${ifDefined(variant)}
    style=${styleMap({ '--ak-glow': glowColor })}
    aria-label=${label ?? 'Composer'}
    @submit=${onSubmit}
  >
    ${children}
  </form>`
}
function Addon(...children: unknown[]) {
  return html`<div class="ak-addon">${children}</div>`
}
function Box(...children: unknown[]) {
  return html`<div class="ak-box">
    <span aria-hidden="true" class="ak-halo"
      ><span><span class="ak-flare"></span></span></span
    >${children}
  </div>`
}
function Toolbar(...children: unknown[]) {
  return html`<div class="ak-bar">${children}</div>`
}
function Input(options: InputOptions = {}) {
  const input = { label: 'Message', placeholder: 'Send a message...', onInput: nothing, ...options }
  return html`<textarea
    aria-label=${input.label}
    name=${input.name ?? 'message'}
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

function actionLabel(options: ActionOptions) {
  return options.label ?? actionAttributes(!!options.onStop)['aria-label']
}
function Action(options: ActionOptions = {}, icon?: unknown) {
  const attrs = actionAttributes(!!options.onStop)
  return html`<button
    class="ak-action"
    aria-label=${actionLabel(options)}
    aria-describedby=${ifDefined(options.descriptionId)}
    ?disabled=${options.disabled}
    @click=${options.onStop}
    type=${attrs.type}
  >
    ${icon ?? glyph(!!options.onStop)}
  </button>`
}
export const Composer = { Root, Addon, Box, Input, Toolbar, Action }
function glyph(stop: boolean) {
  return html`<svg aria-hidden="true" viewBox="0 0 16 16">
    ${stop ? html`<rect x="2.5" y="2.5" width="11" height="11" rx="1.4" fill="currentColor" />` : html`<path d="M8 14V2m-5 5 5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />`}
  </svg>`
}
