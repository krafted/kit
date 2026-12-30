import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: {
    boxSizing: 'border-box',
    minWidth: 0,
    width: '100%',
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-sm)',
    lineHeight: 1.45,
    borderRadius: 'var(--radius-xl)',
    backgroundColor: 'var(--q-bg,var(--card))',
    color: 'var(--foreground)',
    borderWidth: 'var(--q-border,1px)',
    borderColor: 'var(--border)',
    borderStyle: 'solid',
    padding: 'var(--q-pad,12px 18px 14px)',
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
    borderRadius: 'var(--radius-lg)',
    marginInline: -6,
  },
})
export const classes = { root: stylex.props(s.root).className, row: stylex.props(s.row).className }
