import * as stylex from '@stylexjs/stylex'
const styles = stylex.create({
  root: {
    display: 'inline-block',
    position: 'relative',
    verticalAlign: 'middle',
    flexShrink: 0,
    width: 'var(--toggle-width)',
    height: 'var(--toggle-height)',
    borderRadius: 999,
    userSelect: 'none',
  },
})
export const classes = { root: stylex.props(styles.root).className }
