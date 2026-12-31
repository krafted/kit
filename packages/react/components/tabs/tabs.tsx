'use client'
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { classes, connectTabs, type TabsOptions, type ListOptions } from '@kit/core/tabs'
import { Truncate } from '../truncate/truncate'
type Div = ComponentPropsWithoutRef<'div'>
type Button = ComponentPropsWithoutRef<'button'>
function Root({
  value,
  defaultValue,
  variant,
  orientation,
  scrollMode,
  order,
  defaultOrder,
  reorderable,
  onOrderChange,
  onValueChange,
  className = '',
  ...props
}: Omit<Div, 'defaultValue'> & TabsOptions) {
  const root = useRef<HTMLDivElement>(null)
  const change = useRef({ onValueChange, onOrderChange })
  useLayoutEffect(() => {
    change.current = { onValueChange, onOrderChange }
  })
  useLayoutEffect(
    () =>
      connectTabs(
        root.current!,
        (v) => change.current.onValueChange?.(v),
        (ids) => change.current.onOrderChange?.(ids),
      ),
    [],
  )
  return (
    <div
      {...props}
      data-tabs=""
      ref={root}
      data-value={value}
      data-default={defaultValue}
      data-tabs-variant={variant}
      data-orientation={orientation}
      data-scroll-mode={scrollMode}
      data-reorderable={reorderable ? 'true' : undefined}
      data-order={JSON.stringify(order)}
      data-default-order={JSON.stringify(defaultOrder)}
      className={classes.root + ' ' + className}
    />
  )
}
function Bar(props: Div) {
  return <div data-tabs-bar="" {...props} />
}
function List({
  'aria-label': label,
  'aria-labelledby': labelled,
  'aria-describedby': described,
  children,
  previousLabel = 'Scroll to previous tabs',
  nextLabel = 'Scroll to next tabs',
  className,
  ...props
}: Div & ListOptions) {
  return (
    <div data-tabs-strip="">
      <button type="button" data-tabs-scroll="previous" aria-label={previousLabel} />
      <div
        data-tabs-list=""

        {...props}
        className={[classes.list, className].join(' ')}
      >
        <div role="tablist" aria-label={label} aria-labelledby={labelled} aria-describedby={described} />
        {children}
      </div>
      <button type="button" data-tabs-scroll="next" aria-label={nextLabel} />
    </div>
  )
}
function Item(props: Div) {
  return <div role="presentation" data-tabs-item="" {...props} />
}
function Trigger({ value, className = '', children, ...props }: Button & { value: string }) {
  return (
    <button
      type="button"
      role="tab"
      {...props}
      data-value={value}
      className={classes.trigger + ' ' + className}
    >
      <Truncate>{children}</Truncate>
    </button>
  )
}
function Close(props: Button) {
  return <button type="button" tabIndex={-1} data-tabs-close="" aria-label="Close tab" {...props} />
}
function Preview({ children, className = '', ...props }: Div) {
  return (
    <div
      data-tabs-preview=""
      popover="manual"
      role="tooltip"
      {...props}
      className={classes.preview + ' ' + className}
    >
      <div data-preview-label="">{children}</div>
    </div>
  )
}
function Content({ value, ...props }: Div & { value: string }) {
  return <div hidden tabIndex={0} role="tabpanel" data-value={value} {...props} />
}
function Badge(props: ComponentPropsWithoutRef<'span'>) {
  return <span data-tabs-badge="" {...props} />
}
export const Tabs = { Root, Bar, List, Item, Trigger, Badge, Close, Preview, Content }
