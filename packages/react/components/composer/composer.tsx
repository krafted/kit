'use client'
import { createContext, use, useLayoutEffect, useRef, type ComponentProps } from 'react'
import { actionAttributes, submitOnEnter } from '@agentkit/core/keyboard'
import { observeLayout, measureField } from '@agentkit/core/layout'
import '@agentkit/core/composer.css'

const Turn = createContext<(() => void) | undefined>(undefined)
export type ComposerProps = ComponentProps<'form'> & {
  onStop?: () => void
  glowColor?: string
  variant?: 'default' | 'compact'
}
function Root({ onStop, glowColor, variant, style, className = '', ...form }: ComposerProps) {
  const theme = { '--ak-glow': glowColor, ...style }
  return (
    <Turn value={onStop}>
      <form
        aria-label="Composer"
        {...form}
        data-variant={variant}
        data-working={!!onStop}
        className={'ak-composer ' + className}
        style={theme}
      />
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
    <div {...props} className={'ak-box ' + className}>
      <span ref={halo} aria-hidden="true" className="ak-halo">
        <span>
          <span className="ak-flare" />
        </span>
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
      placeholder="Send a message..."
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
export const Composer = { Root, Addon, Box, Input, Toolbar, Action }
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
