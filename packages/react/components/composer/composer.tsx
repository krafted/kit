'use client'
import type { ComponentProps, ReactNode } from 'react'
import { actionAttributes, submitOnEnter } from '@agentkit/core/keyboard'
import '@agentkit/core/composer.css'

export type ComposerProps = Omit<ComponentProps<'form'>, 'action'> & {
  addon?: ReactNode
  input?: ComponentProps<'textarea'>
  action?: ComponentProps<'button'>
  onStop?: () => void
}

export function Composer({ addon, input, action, onStop, children, className, ...form }: ComposerProps) {
  const attributes = () => actionAttributes(!!onStop)
  return (
    <form aria-label="Composer" {...form} className={formClass(className)}>
      <div className="ak-addon">{addon}</div>
      <div className="ak-box">
        <textarea
          aria-label="Message"
          name="message"
          placeholder="Send a message..."
          {...input}
          onKeyDown={(event) => {
            input?.onKeyDown?.(event)
            submitOnEnter(event.nativeEvent)
          }}
        />
        <div className="ak-bar">
          {children}
          <button
            onClick={onStop}
            {...action}
            aria-label={action?.['aria-label'] ?? attributes()['aria-label']}
            className={actionClass(action)}
            type={attributes().type}
          >
            {icon(action, !!onStop)}
          </button>
        </div>
      </div>
    </form>
  )
}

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

function formClass(value?: string) {
  return 'ak-composer ' + (value ?? '')
}
function actionClass(action: ComposerProps['action']) {
  return 'ak-action ' + (action?.className ?? '')
}
function icon(action: ComposerProps['action'], stop: boolean) {
  return action?.children ?? <Glyph stop={stop} />
}
