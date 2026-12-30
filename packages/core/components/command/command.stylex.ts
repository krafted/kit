import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: {
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    color: 'var(--secondary-foreground)',
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-sm)',
    lineHeight: 1.4,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: 'var(--command-radius, var(--radius-xl))',
    paddingTop: 5,
  },
  list: {
    maxHeight: 'var(--command-height, 370px)',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    scrollbarWidth: 'none',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minHeight: 38,
    paddingInline: 14,
    boxSizing: 'border-box',
    cursor: 'pointer',
    borderRadius: 'calc(var(--command-radius, var(--radius-xl)) - 6px)',
  },
})
export const classes = {
  root: stylex.props(s.root).className,
  list: stylex.props(s.list).className,
  row: stylex.props(s.row).className,
}
