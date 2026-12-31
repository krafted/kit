import { type Handle, type Props, ref } from 'remix/component'
import {
  classes,
  connectTrail,
  placement,
  type TrailOptions,
  type SegmentOptions,
} from '@kit/core/turn-trail'
function Root(h: Handle<Props<'nav'> & TrailOptions>) {
  return () => {
    const { viewportId, side, align, label = 'Chat turns', onTurnSelect, ...p } = h.props
    const pos = placement({ side, align })
    return (
      <nav
        aria-label={label}
        {...p}
        data-turn-trail=""
        data-viewport={viewportId}
        data-side={pos.side}
        data-align={pos.align}
        class={[classes.root, p.class].join(' ')}
        mix={[
          p.mix,
          ref((node, signal) =>
            signal.addEventListener(
              'abort',
              connectTrail(node as HTMLElement, (v) => h.props.onTurnSelect?.(v)),
            ),
          ),
        ]}
      />
    )
  }
}
function Segment(h: Handle<Props<'button'> & SegmentOptions>) {
  return () => {
    const { value, label, size, children, ...p } = h.props
    return (
      <button
        type="button"
        aria-label={label}
        {...p}
        class={[classes.segment, p.class].join(' ')}
        data-value={value}
        data-size={size}
      >
        <span popover="manual" class={classes.preview} dir="auto">
          <span data-preview-label="">{children ?? label}</span>
        </span>
      </button>
    )
  }
}
export const TurnTrail = { Root, Segment }
