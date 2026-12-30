import * as stylex from '@stylexjs/stylex'
const s = stylex.create({ surface: { boxSizing: 'border-box' } })
export const classes = { surface: stylex.props(s.surface).className }
