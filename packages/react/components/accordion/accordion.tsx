'use client'
import { useRef, useLayoutEffect, type ComponentPropsWithoutRef } from 'react'
import { classes, connectAccordion, type AccordionOptions, type ItemOptions } from '@kit/core/accordion'
function Root({ mode, children, className, ...rest }: ComponentPropsWithoutRef<'div'> & AccordionOptions) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => connectAccordion(ref.current!), [])
  return (
    <div
      {...rest}
      data-accordion={mode ?? 'single'}
      ref={ref}
      className={[classes.root, className].join(' ')}
    >
      {children}
    </div>
  )
}
function Item({
  label,
  disabled,
  defaultOpen,
  children,
  ...rest
}: ComponentPropsWithoutRef<'details'> & ItemOptions) {
  return (
    <details {...rest} data-accordion-item="" data-default-open={String(defaultOpen ?? false)}>
      <summary aria-disabled={disabled} tabIndex={disabled ? -1 : 0}>
        <span data-accordion-label="">{label}</span>
      </summary>
      <div data-accordion-body="">{children}</div>
    </details>
  )
}
export const Accordion = { Root, Item }
