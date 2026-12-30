import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: {
    boxSizing: 'border-box',
    minWidth: 0,
    width: '100%',
    fontFamily: 'inherit',
    fontSize: 14,
    lineHeight: 1.45,
    borderRadius: 24,
    backgroundColor: 'var(--q-bg,light-dark(#fff,#101010))',
    color: 'light-dark(#181818,#f5f5f5)',
    borderWidth: 'var(--q-border,1px)',
    borderColor: 'light-dark(#ddd,#292929)',
    borderStyle: 'solid',
    padding: 'var(--q-pad,16px 18px 18px)',
    containerType: 'inline-size',
  },
  row: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: '24px minmax(0,1fr) auto',
    columnGap: 12,
    alignItems: 'start',
    minHeight: 36,
    padding: '6px 10px 6px 6px',
    boxSizing: 'border-box',
    borderRadius: 12,
    marginInline: -6,
  },
})
export const classes = { root: stylex.props(s.root).className, row: stylex.props(s.row).className }
