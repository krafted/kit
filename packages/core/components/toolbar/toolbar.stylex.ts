import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    maxWidth: '100%',
    verticalAlign: 'middle',
  },
  group: { display: 'inline-flex', alignItems: 'center', maxWidth: '100%', flexWrap: 'wrap', gap: 1 },
  separator: { flexShrink: 0, backgroundColor: 'var(--divider)' },
})
export const classes = {
  root: stylex.props(s.root).className,
  group: stylex.props(s.group).className,
  separator: stylex.props(s.separator).className,
}
