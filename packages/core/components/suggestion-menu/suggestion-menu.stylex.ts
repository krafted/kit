import * as stylex from '@stylexjs/stylex'
const styles = stylex.create({
  list: {
    position: 'relative',
    isolation: 'isolate',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    color: 'var(--secondary-foreground)',
    fontSize: 'var(--text-sm)',
    scrollbarWidth: 'none',
    maxHeight: 'min(36dvh, 248px)',
    paddingBlock: 8,
  },
})
export const classes = { list: stylex.props(styles.list).className }
