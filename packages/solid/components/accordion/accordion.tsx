import { splitProps, onCleanup, onMount, type JSX } from 'solid-js'
import { classes, connectAccordion, type AccordionOptions, type ItemOptions } from '@kit/core/accordion'
function Root(props: JSX.IntrinsicElements['div'] & AccordionOptions) {
  const [p, rest] = splitProps(props, ['mode', 'children'])
  let el!: HTMLDivElement
  onMount(() => onCleanup(connectAccordion(el)))
  return (
    <div
      {...rest}
      data-accordion={p.mode ?? 'single'}
      ref={(node) => {
        el = node
      }}
      class={[classes.root, rest.class].join(' ')}
    >
      {p.children}
    </div>
  )
}
function Item(props: JSX.IntrinsicElements['details'] & ItemOptions) {
  const [p, rest] = splitProps(props, ['label', 'disabled', 'defaultOpen', 'children'])
  return (
    <details {...rest} data-accordion-item="" data-default-open={String(p.defaultOpen ?? false)}>
      <summary aria-disabled={p.disabled} tabindex={p.disabled ? -1 : 0}>
        <span data-accordion-label="">{p.label}</span>
      </summary>
      <div data-accordion-body="">{p.children}</div>
    </details>
  )
}
export const Accordion = { Root, Item }
