import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectTabs, type TabsOptions, type ListOptions } from '@kit/core/tabs'
import { Truncate } from '../truncate/truncate'
type Div = Props<'div'>
function Root(h: Handle<Div & TabsOptions>) {
  return () => {
    const {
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
      ...p
    } = h.props
    return (
      <div
        {...p}
        data-tabs=""
        data-value={value}
        data-default={defaultValue}
        data-tabs-variant={variant}
        data-orientation={orientation}
        data-scroll-mode={scrollMode}
        data-reorderable={reorderable ? 'true' : undefined}
        data-order={JSON.stringify(order)}
        data-default-order={JSON.stringify(defaultOrder)}
        class={[classes.root, p.class].join(' ')}
        mix={[
          p.mix,
          ref((node, signal) =>
            signal.addEventListener(
              'abort',
              connectTabs(
                node as HTMLElement,
                (v) => h.props.onValueChange?.(v),
                (ids) => h.props.onOrderChange?.(ids),
              ),
            ),
          ),
        ]}
      />
    )
  }
}
function Bar(h: Handle<Div>) {
  return () => <div {...h.props} data-tabs-bar="" />
}
function List(h: Handle<Div & ListOptions>) {
  return () => {
    const {
      'aria-label': label,
      'aria-labelledby': by,
      'aria-describedby': desc,
      children,
      previousLabel = 'Scroll to previous tabs',
      nextLabel = 'Scroll to next tabs',
      ...p
    } = h.props
    return (
      <div data-tabs-strip="">
        <button type="button" data-tabs-scroll="previous" aria-label={previousLabel} />
        <div {...p} data-tabs-list="" class={[classes.list, p.class].join(' ')}>
          <div role="tablist" aria-label={label} aria-labelledby={by} aria-describedby={desc} />
          {children}
        </div>
        <button type="button" data-tabs-scroll="next" aria-label={nextLabel} />
      </div>
    )
  }
}
function Trigger(h: Handle<Props<'button'> & { value: string }>) {
  return () => {
    const { value, children, ...p } = h.props
    return (
      <button type="button" role="tab" {...p} data-value={value} class={[classes.trigger, p.class].join(' ')}>
        <Truncate>{children}</Truncate>
      </button>
    )
  }
}
function Item(h: Handle<Div>) {
  return () => <div {...h.props} data-tabs-item="" role="presentation" />
}
function Preview(h: Handle<Div>) {
  return () => (
    <div
      {...h.props}
      data-tabs-preview=""
      role="tooltip"
      popover="manual"
      class={[classes.preview, h.props.class].join(' ')}
    >
      <div data-preview-label="">{h.props.children}</div>
    </div>
  )
}
function Close(h: Handle<Props<'button'>>) {
  return () => <button type="button" tabIndex={-1} data-tabs-close="" aria-label="Close tab" {...h.props} />
}
function Content(h: Handle<Div & { value: string }>) {
  return () => {
    const { value, ...p } = h.props
    return <div hidden tabIndex={0} role="tabpanel" data-value={value} {...p} />
  }
}
function Badge(h: Handle<Props<'span'>>) {
  return () => <span {...h.props} data-tabs-badge="" />
}
export const Tabs = { Root, Bar, List, Trigger, Item, Preview, Close, Content, Badge }
