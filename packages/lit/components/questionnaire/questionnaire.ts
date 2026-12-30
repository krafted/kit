import { html, nothing } from 'lit'
import { ref } from 'lit/directives/ref.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import {
  classes,
  connectQuestionnaire,
  icon,
  pageProps,
  shortcut,
  type QuestionnaireOptions as Props,
  type Icon,
  type Choice,
} from '@kit/core/questionnaire'
import { Button } from '../button/button'
import { Tooltip } from '../tooltip/tooltip'
export type { Question, Choice, Answers, QuestionnaireOptions } from '@kit/core/questionnaire'
export function Questionnaire(p: Props & { className?: string }) {
  let release: (() => void) | undefined
  function mount(el?: Element) {
    release?.()
    if (el) release = connectQuestionnaire(el as HTMLElement, () => p)
  }
  return html`<div ${ref(mount)} data-questionnaire class=${[classes.root, p.className].join(' ')}>
    ${p.questions.map((_, i) => page(p, i))}
  </div>`
}
function glyph(p: Props, key: Icon) {
  return html`<i data-q-icon aria-hidden="true" style=${'--q-mask:' + icon(p, key)}></i>`
}
function page(p: Props, i: number) {
  const v = pageProps(p, i),
    q = v.q
  return html`<div
    data-q-page=${q.id}
    role="group"
    aria-label=${v.count + ' · ' + q.prompt}
    data-multi=${String(!!q.multiple)}
    ?hidden=${i !== 0}
    tabindex=${i === 0 ? 0 : -1}
  >
    ${header(p, v)}
    <div data-q-prompt>${q.prompt}</div>
    ${q.multiple ? html`<div data-q-note>Select all that apply</div>` : nothing}
    ${q.options.map((o, j) => option(p, o, j))} ${footer(p, v)}
  </div>`
}
type Page = ReturnType<typeof pageProps>
function header(p: Props, v: Page) {
  return html`<div data-q-header>
    ${glyph(p, 'question')}<span>${v.title}</span> ${
      v.pages
        ? html`<button
              type="button"
              data-act="previous"
              aria-label="Previous question"
              ?disabled=${v.index === 0}
            >
              ${glyph(p, 'previous')}
            </button>
            <span data-q-count>${v.count}</span>
            <button type="button" data-act="next" aria-label="Next question" ?disabled=${v.last}>
              ${glyph(p, 'next')}
            </button>`
        : nothing
    }
    ${p.onDismiss ? html`<button type="button" data-act="dismiss" aria-label="Close questionnaire">${glyph(p, 'close')}</button>` : nothing}
  </div>`
}
function footer(p: Props, v: Page) {
  return html`<div data-q-footer>
    ${v.q.freeform !== false ? html`<label data-q-write>${glyph(p, 'write')}<input aria-label=${v.placeholder} placeholder=${v.placeholder} /></label>` : nothing}
    <div data-q-actions>
      <span data-act="skip">${Button({ size: 'sm', shape: 'pill', variant: 'outline' }, 'Skip')}</span>
      <span data-act="accept" data-q-accept
        >${Button({ size: 'sm', shape: 'pill', variant: 'primary' }, v.action)}</span
      >
    </div>
  </div>`
}
function option(p: Props, o: Choice, j: number) {
  return html`<div data-q-row class=${classes.row}>
    <button
      data-answer
      type="button"
      value=${o.value}
      ?disabled=${o.disabled}
      aria-pressed="false"
      aria-label=${j + 1 + '. ' + o.label}
      aria-keyshortcuts=${ifDefined(shortcut(j))}
    >
      ${j + 1}
    </button>
    <span data-q-label
      >${o.label}${o.description ? Tooltip.Root(html`<button type="button" data-q-info aria-label=${'About ' + o.label}>${glyph(p, 'info')}</button>`, Tooltip.Content({}, o.description)) : nothing}</span
    >
    ${o.recommended ? html`<span data-q-badge>Recommended</span>` : nothing}
  </div>`
}
