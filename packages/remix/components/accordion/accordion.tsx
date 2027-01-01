import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectAccordion, type AccordionOptions, type ItemOptions } from '@kit/core/accordion'
function Root(h: Handle<Props<'div'> & AccordionOptions>) {
  return () => {
    const { mode, children, ...rest } = h.props
    return (
      <div
        {...rest}
        data-accordion={mode ?? 'single'}
        class={[classes.root, rest.class].join(' ')}
        mix={[
          rest.mix,
          ref((node, signal) => signal.addEventListener('abort', connectAccordion(node as HTMLElement))),
        ]}
      >
        {children}
      </div>
    )
  }
}
function Item(h: Handle<Props<'details'> & ItemOptions>) {
  return () => {
    const { label, disabled, defaultOpen, children, ...rest } = h.props
    return (
      <details {...rest} data-accordion-item="" data-default-open={String(defaultOpen ?? false)}>
        <summary aria-disabled={disabled} tabindex={disabled ? -1 : 0}>
          <span data-accordion-label="">{label}</span>
        </summary>
        <div data-accordion-body="">{children}</div>
      </details>
    )
  }
}
export const Accordion = { Root, Item }
