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
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--kbd-size,var(--text-xs))',
    fontWeight: 550,
    lineHeight: 1,
    cornerShape: 'squircle',
    borderRadius: { default: '0.52em', '@supports (corner-shape: squircle)': '0.84em' },
    color: 'var(--kbd-color,color-mix(in srgb,currentColor 68%,transparent))',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: 'color-mix(in srgb,currentColor 36%,transparent)',
    whiteSpace: 'nowrap',
  },
})
export const classes = { group: stylex.props(s.group).className, key: stylex.props(s.key).className }
