import { splitProps, type JSX } from 'solid-js'
import { actionAttributes, submitOnEnter } from '@agentkit/core/keyboard'
import '@agentkit/core/composer.css'
export type ComposerProps = Omit<JSX.FormHTMLAttributes<HTMLFormElement>, 'action'> & {
  addon?: JSX.Element
  input?: Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onKeyDown'> & {
    onKeyDown?: (event: KeyboardEvent) => void
  }
  action?: JSX.ButtonHTMLAttributes<HTMLButtonElement>
  onStop?: () => void
}
export function Composer(props: ComposerProps) {
  const [p, form] = splitProps(props, ['addon', 'children', 'input', 'action', 'onStop', 'class'])
  const attributes = () => actionAttributes(!!p.onStop)
  return (
    <form aria-label="Composer" {...form} class={formClass(p.class)}>
      <div class="ak-addon">{p.addon}</div>
      <div class="ak-box">
        <textarea
          aria-label="Message"
          name="message"
          placeholder="Send a message..."
          {...p.input}
          onKeyDown={(event) => {
            p.input?.onKeyDown?.(event)
            submitOnEnter(event)
          }}
        />
        <div class="ak-bar">
          {p.children}
          <button
            onClick={() => p.onStop?.()}
            {...p.action}
            aria-label={p.action?.['aria-label'] ?? attributes()['aria-label']}
            class={actionClass(p.action)}
            type={attributes().type}
          >
            {icon(p.action, !!p.onStop)}
          </button>
        </div>
      </div>
    </form>
  )
}
function Glyph(props: { stop: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16">
      {props.stop ? (
        <rect x="2.5" y="2.5" width="11" height="11" rx="1.4" fill="currentColor" />
      ) : (
        <path
          d="M8 14V2m-5 5 5-5 5 5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      )}
    </svg>
  )
}

function formClass(value?: string) {
  return 'ak-composer ' + (value ?? '')
}
function actionClass(action: ComposerProps['action']) {
  return 'ak-action ' + (action?.class ?? '')
}
function icon(action: ComposerProps['action'], stop: boolean) {
  return action?.children ?? <Glyph stop={stop} />
}
