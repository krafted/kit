import { type Handle, type Props, ref } from 'remix/component'
import { classes, segmentClass, connectSegments, type SegmentOptions } from '@kit/core/segmented-control'
function Root(h: Handle<Props<'div'> & SegmentOptions>) {
  return () => {
    const { material, value, defaultValue, onValueChange, ...p } = h.props
    return (
      <div
        {...p}
        role="radiogroup"
        data-segments=""
        data-value={value}
        data-default={defaultValue}
        class={[segmentClass(material), p.class].join(' ')}
        mix={[
          p.mix,
          ref((node, signal) =>
            signal.addEventListener(
              'abort',
              connectSegments(node as HTMLElement, (v) => h.props.onValueChange?.(v)),
            ),
          ),
        ]}
      />
    )
  }
}
function Item(h: Handle<Props<'button'> & { value: string }>) {
  return () => (
    <button
      aria-checked="false"
      tabIndex={-1}
      {...h.props}
      role="radio"
      type="button"
      class={[classes.item, h.props.class].join(' ')}
    />
  )
}
export const SegmentedControl = { Root, Item }
