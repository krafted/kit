import { createEffect, onMount, onCleanup, createContext, useContext, splitProps, type JSX } from 'solid-js'
import { actionAttributes, submitOnEnter } from '@agentkit/core/keyboard'
import { observeLayout, measureField } from '@agentkit/core/layout'
import '@agentkit/core/composer.css'

const Turn = createContext<() => ComposerProps['onStop']>(() => undefined)
export type ComposerProps = JSX.FormHTMLAttributes<HTMLFormElement> & {
  onStop?: () => void
  glowColor?: string
  variant?: 'default' | 'compact'
}
type Layer = JSX.HTMLAttributes<HTMLDivElement>
function theme(color: string | undefined, style: ComposerProps['style']) {
  if (typeof style === 'string') return '--ak-glow:' + (color ?? '#629fff') + ';' + style
  return { '--ak-glow': color, ...style }
}
function Root(props: ComposerProps) {
  const [p, form] = splitProps(props, ['variant', 'onStop', 'glowColor', 'class', 'children', 'style'])
  return (
    <Turn.Provider value={() => p.onStop}>
      <form
        aria-label="Composer"
        {...form}
        data-variant={p.variant}
        data-working={!!p.onStop}
        class={'ak-composer ' + (p.class ?? '')}
        style={theme(p.glowColor, p.style)}
      >
        {p.children}
      </form>
    </Turn.Provider>
  )
}
function Addon(props: Layer) {
  return <div {...props} class={'ak-addon ' + (props.class ?? '')} />
}
function Box(props: Layer) {
  let halo!: HTMLSpanElement
  onMount(() => onCleanup(observeLayout(halo)))
  const [p, div] = splitProps(props, ['children', 'class'])
  return (
    <div {...div} class={'ak-box ' + (p.class ?? '')}>
      <span
        ref={(element) => {
          halo = element
        }}
        aria-hidden="true"
        class="ak-halo"
      >
        <span>
          <span class="ak-flare" />
        </span>
      </span>
      {p.children}
    </div>
  )
}
type Field = Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onKeyDown'> & {
  onKeyDown?: (event: KeyboardEvent) => void
}
function Input(props: Field) {
  const [p, field] = splitProps(props, ['onKeyDown', 'ref'])
  let input!: HTMLTextAreaElement
  createEffect(() => {
    void props.value
    if (input.form) measureField(input.form)
  })
  return (
    <textarea
      aria-label="Message"
      name="message"
      placeholder="Send a message..."
      {...field}
      ref={(el) => {
        input = el
        if (typeof p.ref === 'function') p.ref(el)
      }}
      onKeyDown={(event) => {
        p.onKeyDown?.(event)
        submitOnEnter(event)
      }}
    />
  )
}
function Toolbar(props: Layer) {
  return <div {...props} class={'ak-bar ' + (props.class ?? '')} />
}
type Button = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
  onClick?: (event: MouseEvent) => void
}
function Action(props: Button) {
  const stop = useContext(Turn)
  const [p, button] = splitProps(props, ['children', 'class', 'onClick'])
  const attrs = () => actionAttributes(!!stop())
  function cancel(event: MouseEvent) {
    if (!event.defaultPrevented) stop()?.()
  }
  return (
    <button
      {...attrs()}
      {...button}
      type={attrs().type}
      class={'ak-action ' + (p.class ?? '')}
      onClick={(event) => {
        p.onClick?.(event)
        cancel(event)
      }}
    >
      {p.children ?? <Glyph stop={!!stop()} />}
    </button>
  )
}
export const Composer = { Root, Addon, Box, Input, Toolbar, Action }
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
