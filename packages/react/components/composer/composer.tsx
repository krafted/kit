'use client'
import { Kbd } from '../kbd/kbd'
import { createContext, use, useLayoutEffect, useRef, type ComponentProps } from 'react'
import { actionAttributes, submitOnEnter } from '@kit/core/keyboard'
import { composerPrompt, boxClass, observeLayout, measureField } from '@kit/core/layout'
import { contextRing, contextLabel, type ContextUsage } from '@kit/core/layout'
import '@kit/core/composer.css'

const Suggestion = createContext<string | undefined>(undefined)
const Turn = createContext<(() => void) | undefined>(undefined)
export type ComposerProps = ComponentProps<'form'> & {
  onStop?: () => void
  suggestion?: string
  typeToFocus?: boolean
  glow?: boolean
  size?: 'default' | 'compact'
}
function Root({ onStop, suggestion, typeToFocus, glow, size, className = '', ...form }: ComposerProps) {
  return (
    <Turn value={onStop}>
      <Suggestion value={suggestion}>
        <form
          aria-label="Composer"
          {...form}
          data-size={size}
          data-working={!!onStop}
          className={'ak-composer ' + className}
          data-suggestion={suggestion}
          data-type-to-focus={String(!!typeToFocus)}
          data-glow={glow}
        />
      </Suggestion>
    </Turn>
  )
}
function Addon({ className = '', ...props }: ComponentProps<'div'>) {
  return <div {...props} className={'ak-addon ' + className} />
}
function Box({ className = '', children, ...props }: ComponentProps<'div'>) {
  const halo = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => observeLayout(halo.current!), [])
  useLayoutEffect(() => {
    measureField(halo.current!.closest('form')!)
  })
  return (
    <div {...props} className={boxClass + ' ' + className}>
      <span ref={halo} aria-hidden="true" className="ak-halo">
        <span>
          <span className="ak-flare" />
        </span>
      </span>
      <span className="ak-completion" aria-hidden="true">
        <span data-initial={use(Suggestion)}></span>
        <Kbd keys={['Tab']} />
      </span>
      {children}
    </div>
  )
}
function Input({ onKeyDown, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      aria-label="Message"
      name="message"
      placeholder={composerPrompt(!!use(Turn))}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        submitOnEnter(event.nativeEvent)
      }}
    />
  )
}
function Toolbar({ className = '', ...props }: ComponentProps<'div'>) {
  return <div {...props} className={'ak-bar ' + className} />
}
function requestStop(stop?: () => void) {
  stop?.()
}
function Action({ children, className = '', onClick, ...props }: ComponentProps<'button'>) {
  const stop = use(Turn)
  const attrs = actionAttributes(!!stop)
  return (
    <button
      {...attrs}
      {...props}
      type={attrs.type}
      className={'ak-action ' + className}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) requestStop(stop)
      }}
    >
      {children ?? <Glyph stop={!!stop} />}
    </button>
  )
}
function Context({ usage }: { usage: ContextUsage }) {
  return (
    <button
      type="button"
      className="ak-context"
      aria-label={contextLabel(usage)}
      aria-expanded="false"
      data-context-usage={JSON.stringify(usage)}
    >
      <i style={{ background: contextRing(usage) }} />
    </button>
  )
}
export const Composer = { Context, Root, Addon, Box, Input, Toolbar, Action }
function Glyph({ stop }: { stop: boolean }) {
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
