import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import {
  classes,
  placement,
  connectTrail,
  type TrailOptions,
  type SegmentOptions,
} from '@kit/core/turn-trail'
function Root(props: TrailOptions & JSX.HTMLAttributes<HTMLElement>) {
  const [local, rest] = splitProps(props, ['viewportId', 'side', 'align', 'label', 'onTurnSelect', 'class'])
  let root!: HTMLElement
  onMount(() => onCleanup(connectTrail(root, (value) => local.onTurnSelect?.(value))))
  return (
    <nav
      aria-label={local.label ?? 'Chat turns'}
      {...rest}
      ref={(el) => {
        root = el
      }}
      data-turn-trail=""
      data-viewport={local.viewportId}
      data-side={placement(local).side}
      data-align={placement(local).align}
      class={classes.root + ' ' + (local.class ?? '')}
    />
  )
}
function Segment(props: SegmentOptions & JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const [local, rest] = splitProps(props, ['value', 'label', 'size', 'children', 'class'])
  return (
    <button
      type="button"
      aria-label={local.label}
      {...rest}
      class={classes.segment + ' ' + (local.class ?? '')}
      data-value={local.value}
      data-size={local.size}
    >
      <span popover="manual" class={classes.preview} dir="auto">
        <span data-preview-label="">{local.children ?? local.label}</span>
      </span>
    </button>
  )
}
export const TurnTrail = { Root, Segment }
