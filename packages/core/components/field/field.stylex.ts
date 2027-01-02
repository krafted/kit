import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: {
    display: 'grid',
    minWidth: 0,
    gap: 6,
    fontFamily: 'var(--font-sans)',
    lineHeight: 1.45,
    color: 'var(--foreground)',
    textAlign: 'start',
  },
})
export const classes = { root: stylex.props(s.root).className }
