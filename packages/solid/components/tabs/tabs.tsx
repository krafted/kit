import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, connectTabs, type TabsOptions, type ListOptions } from '@kit/core/tabs'
import { Truncate } from '../truncate/truncate'
type Div = JSX.HTMLAttributes<HTMLDivElement>
type Button = JSX.ButtonHTMLAttributes<HTMLButtonElement>
function Root(props: Div & TabsOptions) {
  const [p, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'variant',
    'orientation',
    'scrollMode',
    'order',
    'defaultOrder',
    'reorderable',
    'onOrderChange',
    'onValueChange',
    'class',
  ])
  let root!: HTMLDivElement
  onMount(() =>
    onCleanup(
      connectTabs(
        root,
        (v) => p.onValueChange?.(v),
        (ids) => p.onOrderChange?.(ids),
      ),
    ),
  )
  return (
    <div
      {...rest}
      data-tabs=""
      ref={(el) => {
        root = el
      }}
      data-value={p.value}
      data-default={p.defaultValue}
      data-tabs-variant={p.variant}
      data-orientation={p.orientation}
      data-scroll-mode={p.scrollMode}
      data-reorderable={p.reorderable ? 'true' : undefined}
      data-order={JSON.stringify(p.order)}
      data-default-order={JSON.stringify(p.defaultOrder)}
      class={classes.root + ' ' + (p.class ?? '')}
    />
  )
}
function Bar(props: Div) {
  return <div data-tabs-bar="" {...props} />
}
function List(props: Div & ListOptions) {
  const [p, rest] = splitProps(props, [
    'class',
    'children',
    'aria-label',
    'aria-labelledby',
    'aria-describedby',
    'previousLabel',
    'nextLabel',
  ])
  return (
    <div data-tabs-strip="">
      <button
        type="button"
        data-tabs-scroll="previous"
        aria-label={p.previousLabel ?? 'Scroll to previous tabs'}
      />
      <div
        data-tabs-list=""

        {...rest}
        class={[classes.list, p.class].join(' ')}
      >
        <div
          role="tablist"
          aria-label={p['aria-label']}
          aria-labelledby={p['aria-labelledby']}
          aria-describedby={p['aria-describedby']}
        />
        {p.children}
      </div>
      <button type="button" data-tabs-scroll="next" aria-label={p.nextLabel ?? 'Scroll to next tabs'} />
    </div>
  )
}
function Item(props: Div) {
  return <div role="presentation" data-tabs-item="" {...props} />
}
function Trigger(props: Button & { value: string }) {
  const [p, rest] = splitProps(props, ['class', 'value', 'children'])
  return (
    <button
      type="button"
      role="tab"
      {...rest}
      data-value={p.value}
      class={[classes.trigger, p.class].join(' ')}
    >
      <Truncate>{p.children}</Truncate>
    </button>
  )
}
function Close(props: Button) {
  return <button type="button" tabIndex={-1} data-tabs-close="" aria-label="Close tab" {...props} />
}
function Preview(props: Div) {
  const [p, rest] = splitProps(props, ['class', 'children'])
  return (
    <div
      data-tabs-preview=""
      popover="manual"
      role="tooltip"
      {...rest}
      class={[classes.preview, p.class].join(' ')}
    >
      <div data-preview-label="">{p.children}</div>
    </div>
  )
}
function Content(props: Div & { value: string }) {
  const [p, rest] = splitProps(props, ['value'])
  return <div hidden tabIndex={0} role="tabpanel" data-value={p.value} {...rest} />
}
function Badge(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  return <span data-tabs-badge="" {...props} />
}
export const Tabs = { Root, Bar, List, Item, Trigger, Badge, Close, Preview, Content }
