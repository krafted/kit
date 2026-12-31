import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, segmentClass, connectSegments, type SegmentOptions } from '@kit/core/segmented-control'
function Root(props: JSX.HTMLAttributes<HTMLDivElement> & SegmentOptions) {
  const [local, rest] = splitProps(props, ['material', 'value', 'defaultValue', 'onValueChange', 'class'])
  let root!: HTMLDivElement
  onMount(() => onCleanup(connectSegments(root, (v) => local.onValueChange?.(v))))
  return (
    <div
      {...rest}
      ref={(el) => {
        root = el
      }}
      role="radiogroup"
      data-segments=""
      data-default={local.defaultValue}
      data-value={local.value}
      class={segmentClass(local.material) + ' ' + (local.class ?? '')}
    />
  )
}
function Item(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }) {
  const [local, rest] = splitProps(props, ['class'])
  return (
    <button
      aria-checked={false}
      tabIndex={-1}
      {...rest}
      type="button"
      role="radio"
      class={classes.item + ' ' + (local.class ?? '')}
    />
  )
}
export const SegmentedControl = { Root, Item }
