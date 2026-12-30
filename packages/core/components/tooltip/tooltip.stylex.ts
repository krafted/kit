import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: { display: 'contents' },
  content: {
    position: 'fixed',
    inset: '0 auto auto 0',
    margin: 0,
    borderWidth: 0,
    boxSizing: 'border-box',
    width: 'max-content',
    maxWidth: 'min(20rem, 100vw - 16px)',
    paddingBlock: 4,
    paddingInline: 12,
    borderRadius: '9999px',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    textAlign: 'center',
    fontFamily: 'inherit',
    fontWeight: 500,
    fontSize: 'var(--tooltip-font-size,14px)',
    lineHeight: '20px',
    overflowWrap: 'anywhere',
    pointerEvents: 'none',
    userSelect: 'none',
    color: 'light-dark(#21201c,#eeeeec)',
  },
})
export const classes = { root: stylex.props(s.root).className, content: stylex.props(s.content).className }
