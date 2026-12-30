import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  root: {
    position: 'relative',
    isolation: 'isolate',
    width: '100%',
    overflowY: 'auto',
    margin: 0,
    listStyle: 'none',
    color: 'var(--subtle-foreground)',
    fontSize: 'var(--text-sm)',
  },
  item: {
    alignItems: 'center',
    position: 'relative',
    boxSizing: 'border-box',
  },
  attachment: {
    width: 28,
    height: 28,
    flexShrink: 0,
    borderRadius: 9,
    backgroundColor: 'var(--control-fill)',
    objectFit: 'cover',
    boxSizing: 'border-box',
  },
})
export const classes = {
  root: stylex.props(styles.root).className,
  item: stylex.props(styles.item).className,
  attachment: stylex.props(styles.attachment).className,
}
