import * as stylex from '@stylexjs/stylex'

const s = stylex.create({
  root: {
    display: 'block',
    minWidth: 0,
    maxWidth: '100%',
    overflowX: 'auto',
    overflowY: 'hidden',
    scrollbarWidth: 'none',
    whiteSpace: 'nowrap',
    overscrollBehaviorX: 'contain',
    outline: { ':focus-visible': '2px solid currentColor' },
    outlineOffset: -2,
  },
  track: {
    display: 'flex',
    width: 'max-content',
    columnGap: 'var(--truncate-gap, 2rem)',
  },
  copy: { userSelect: 'none', pointerEvents: 'none' },
})
export const classes = {
  root: stylex.props(s.root).className,
  track: stylex.props(s.track).className,
  copy: stylex.props(s.copy).className,
}
