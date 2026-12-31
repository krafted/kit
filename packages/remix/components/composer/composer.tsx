import { Kbd } from '../kbd/kbd'
import { ref, on, type Handle, type Props } from 'remix/component'
import { submitOnEnter, actionAttributes } from '@kit/core/keyboard'
import { composerPrompt, boxClass, observeLayout } from '@kit/core/layout'
import { contextRing, contextLabel, type ContextUsage } from '@kit/core/layout'
import '@kit/core/composer.css'
export type ComposerProps = Props<'form'> & {
  onStop?: () => void
  size?: 'default' | 'compact'
  suggestion?: string
  typeToFocus?: boolean
  glow?: boolean
}
function Root(h: Handle<ComposerProps, () => ComposerProps>) {
  h.context.set(() => h.props)
  return () => {
    const { size, glow, suggestion, typeToFocus, onStop, ...p } = h.props
    return (
      <form
        aria-label="Composer"
        {...p}
        class={['ak-composer', p.class].join(' ')}
        data-size={size}
        data-suggestion={suggestion}
        data-type-to-focus={String(!!typeToFocus)}
        data-glow={glow}
        data-working={String(!!onStop)}
      />
    )
  }
}
function Box(h: Handle<Props<'div'>>) {
  return () => (
    <div {...h.props} class={[boxClass, h.props.class].join(' ')}>
      <span
        aria-hidden="true"
        class="ak-halo"
        mix={ref((node, s) => s.addEventListener('abort', observeLayout(node)))}
      >
        <span>
          <span class="ak-flare" />
        </span>
      </span>
      <span class="ak-completion" aria-hidden="true">
        <span></span>
        <Kbd keys={['Tab']} />
      </span>
      {h.props.children}
    </div>
  )
}
function Addon(h: Handle<Props<'div'>>) {
  return () => <div {...h.props} class={['ak-addon', h.props.class].join(' ')} />
}
function Toolbar(h: Handle<Props<'div'>>) {
  return () => <div {...h.props} class={['ak-bar', h.props.class].join(' ')} />
}
function Input(h: Handle<Props<'textarea'>>) {
  const turn = h.context.get(Root)
  return () => (
    <textarea
      name="message"
      aria-label="Message"
      placeholder={composerPrompt(!!turn().onStop)}
      {...h.props}
      mix={[h.props.mix, on('keydown', (e) => submitOnEnter(e))]}
    />
  )
}
function Action(h: Handle<Props<'button'>>) {
  const turn = h.context.get(Root)
  return () => {
    const stop = turn().onStop
    const attrs = actionAttributes(!!stop)
    return (
      <button
        {...attrs}
        {...h.props}
        type={attrs.type}
        class={['ak-action', h.props.class].join(' ')}
        mix={[
          h.props.mix,
          on('click', (e) => {
            if (!e.defaultPrevented) stop?.()
          }),
        ]}
      >
        {h.props.children ?? glyph(!!stop)}
      </button>
    )
  }
}
function Context(h: Handle<{ usage: ContextUsage }>) {
  return () => (
    <button
      type="button"
      class="ak-context"
      aria-label={contextLabel(h.props.usage)}
      aria-expanded="false"
      data-context-usage={JSON.stringify(h.props.usage)}
    >
      <i style={{ background: contextRing(h.props.usage) }} />
    </button>
  )
}
export const Composer = { Context, Root, Box, Addon, Toolbar, Input, Action }
function glyph(stop: boolean) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16">
      {stop ? (
        <rect x="2.5" y="2.5" width="11" height="11" rx="1.4" fill="currentColor" />
      ) : (
        <path
          d="M8 14V2m-5 5 5-5 5 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
