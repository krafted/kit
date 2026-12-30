import * as stylex from '@stylexjs/stylex'

const s = stylex.create({
  root: {
    display: 'block',
    minWidth: 0,
    maxWidth: '100%',
    overflowX: 'var(--kit-truncate-overflow, auto)',
    overflowY: 'var(--kit-truncate-overflow, hidden)',
    scrollbarWidth: 'none',
    whiteSpace: 'nowrap',
    overscrollBehaviorX: 'contain',
    outline: { ':focus-visible': '2px solid currentColor' },
    outlineOffset: -2,
  },
  label: {
    userSelect: 'none',
    pointerEvents: 'none',
    position: 'absolute',
    insetInlineStart: 0,
    top: 0,
    width: 'max-content',
  },
  track: {
    display: 'var(--kit-truncate-display, flex)',
    width: 'var(--kit-truncate-width, max-content)',
    position: 'relative',
  },
  // The repeat must not contribute to the track's intrinsic width.
  copy: {
    position: 'absolute',
    insetInlineStart: 'calc(100% + var(--truncate-gap, 2rem))',
    top: 0,
    width: 'max-content',
    userSelect: 'none',
    pointerEvents: 'none',
  },
})
export const classes = {
  root: stylex.props(s.root).className,
  label: stylex.props(s.label).className,
  track: stylex.props(s.track).className,
  copy: stylex.props(s.copy).className,
}
