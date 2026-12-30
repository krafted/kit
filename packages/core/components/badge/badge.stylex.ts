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
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-xs)',
    fontWeight: 500,
    lineHeight: 1.4,
    gap: 4,
    borderRadius: 'var(--radius-sm)',
    minWidth: 19,
    minHeight: 19,
    paddingInline: 5,
    backgroundColor: 'var(--control-fill)',
    color: 'var(--secondary-foreground)',
  },
  accent: {
    backgroundColor: 'var(--badge-accent, var(--accent))',
    color: 'var(--accent-foreground)',
    borderRadius: 99,
    paddingInline: 8,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--border)',
    color: 'var(--muted-foreground)',
  },
})
export const classes = {
  default: stylex.props(s.base).className,
  accent: stylex.props(s.base, s.accent).className,
  outline: stylex.props(s.base, s.outline).className,
}
