import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: {
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    backgroundColor: 'light-dark(#fff,#0c0c0c)',
    color: 'light-dark(#222,#ededed)',
    fontFamily: 'inherit',
    fontSize: 14,
    lineHeight: 1.4,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'light-dark(#ddd,#272727)',
    borderRadius: 'var(--command-radius, 24px)',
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
    borderRadius: 'calc(var(--command-radius, 24px) - 6px)',
  },
})
export const classes = {
  root: stylex.props(s.root).className,
  list: stylex.props(s.list).className,
  row: stylex.props(s.row).className,
}
