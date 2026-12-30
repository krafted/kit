import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  group: { display: 'inline-flex', alignItems: 'center', gap: 3, flexShrink: 0, verticalAlign: 'middle' },
  key: {
    display: 'inline-grid',
    placeItems: 'center',
    boxSizing: 'border-box',
    height: '1.68em',
    minWidth: '1.68em',
    paddingInline: '0.22em',
    fontFamily: 'inherit',
    fontSize: 'var(--kbd-size,12px)',
    fontWeight: 550,
    lineHeight: 1,
    borderRadius: '0.52em',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: 'color-mix(in srgb,currentColor 22%,transparent)',
    whiteSpace: 'nowrap',
  },
})
export const classes = { group: stylex.props(s.group).className, key: stylex.props(s.key).className }
