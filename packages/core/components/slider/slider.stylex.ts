import * as stylex from '@stylexjs/stylex'
const styles = stylex.create({
  root: {
    display: 'inline-block',
    position: 'relative',
    verticalAlign: 'middle',
    width: 'min(280px, 100%)',
    height: 44,
    borderRadius: 999,
    userSelect: 'none',
  },
})
export const classes = { root: stylex.props(styles.root).className }
