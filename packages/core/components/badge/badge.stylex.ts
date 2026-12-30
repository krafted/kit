import * as stylex from '@stylexjs/stylex'

const s = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxSizing: 'border-box',
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
    fontFamily: 'inherit',
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.4,
    gap: 4,
    borderRadius: 6,
    minWidth: 19,
    minHeight: 19,
    paddingInline: 5,
    backgroundColor: 'light-dark(#0001,#ffffff12)',
    color: 'light-dark(#303030,#e2e2e2)',
  },
  accent: {
    backgroundColor: 'var(--badge-accent, #9ac8ff)',
    color: '#102136',
    borderRadius: 99,
    paddingInline: 8,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'light-dark(#ddd,#333)',
    color: 'light-dark(#585858,#aaa)',
  },
})
export const classes = {
  default: stylex.props(s.base).className,
  accent: stylex.props(s.base, s.accent).className,
  outline: stylex.props(s.base, s.outline).className,
}
