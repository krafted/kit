import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  root: { position: 'relative', display: 'inline-grid', maxWidth: '100%', verticalAlign: 'baseline' },
})
export const classes = { root: stylex.props(styles.root).className }
