import * as stylex from '@stylexjs/stylex'

const s = stylex.create({
  root: {
    position: 'relative',
    isolation: 'isolate',
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: 0,
  },
})
export const classes = { root: stylex.props(s.root).className }
