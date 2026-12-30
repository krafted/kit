import * as stylex from '@stylexjs/stylex'
const styles = stylex.create({
  root: { display: 'inline-flex', alignItems: 'center', maxWidth: '100%' },
  trigger: {
    display: 'inline-grid',
    placeItems: 'center',
    position: 'relative',
    cursor: 'zoom-in',
    flexShrink: 0,
    backgroundColor: 'transparent',
    padding: 0,
    borderWidth: 0,
    color: 'inherit',
  },
})
export const classes = {
  root: stylex.props(styles.root).className,
  trigger: stylex.props(styles.trigger).className,
}
