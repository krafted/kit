import * as stylex from '@stylexjs/stylex'
const styles = stylex.create({
  match: {
    color: 'var(--foreground)',
    fontWeight: 650,
    backgroundColor: 'var(--control-fill)',
    borderRadius: 3,
  },
})
export const highlightClass = stylex.props(styles.match).className
