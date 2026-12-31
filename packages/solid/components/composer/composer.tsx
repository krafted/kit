import { Kbd } from '../kbd/kbd'
import { createEffect, onMount, onCleanup, createContext, useContext, splitProps, type JSX } from 'solid-js'
import { actionAttributes, submitOnEnter } from '@kit/core/keyboard'
import { composerPrompt, boxClass, observeLayout, measureField } from '@kit/core/layout'
import { contextRing, contextLabel, type ContextUsage } from '@kit/core/layout'
import '@kit/core/composer.css'

const Turn = createContext<() => ComposerProps['onStop']>(() => undefined)
export type ComposerProps = JSX.FormHTMLAttributes<HTMLFormElement> & {
  onStop?: () => void
  suggestion?: string
  typeToFocus?: boolean
  glow?: boolean
  size?: 'default' | 'compact'
}
type Layer = JSX.HTMLAttributes<HTMLDivElement>

function Root(props: ComposerProps) {
  const [p, form] = splitProps(props, [
    'size',
    'onStop',
    'glow',
    'suggestion',
    'typeToFocus',
    'class',
    'children',
  ])
  return (
    <Turn.Provider value={() => p.onStop}>
      <form
        aria-label="Composer"
        {...form}
        data-size={p.size}
        data-working={!!p.onStop}
        class={'ak-composer ' + (p.class ?? '')}
        data-suggestion={p.suggestion}
        data-type-to-focus={String(!!p.typeToFocus)}
        data-glow={p.glow}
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
    <div {...div} class={boxClass + ' ' + (p.class ?? '')}>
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
      <span class="ak-completion" aria-hidden="true">
        <span></span>
        <Kbd keys={['Tab']} />
      </span>
      {p.children}
    </div>
  )
}
type Field = Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onKeyDown'> & {
  onKeyDown?: (event: KeyboardEvent) => void
}
function Input(props: Field) {
  const turn = useContext(Turn)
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
      placeholder={composerPrompt(!!turn())}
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
function Context(props: { usage: ContextUsage }) {
  return (
    <button
      type="button"
      class="ak-context"
      aria-label={contextLabel(props.usage)}
      aria-expanded="false"
      data-context-usage={JSON.stringify(props.usage)}
    >
      <i style={{ background: contextRing(props.usage) }} />
    </button>
  )
}
export const Composer = { Context, Root, Addon, Box, Input, Toolbar, Action }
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
