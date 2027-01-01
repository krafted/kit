import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: { fontFamily: 'var(--font-sans)', color: 'var(--foreground)', fontSize: 'var(--text-sm)' },
})
export const classes = { root: stylex.props(s.root).className }
