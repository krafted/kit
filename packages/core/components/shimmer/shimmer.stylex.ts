import * as stylex from '@stylexjs/stylex'

const s = stylex.create({
  root: {
    display: 'inline-block',
    width: 'fit-content',
    minWidth: 0,
    maxWidth: '100%',
    verticalAlign: 'baseline',
  },
})
export const classes = { root: stylex.props(s.root).className }
