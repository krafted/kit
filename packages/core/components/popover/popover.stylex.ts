import * as stylex from '@stylexjs/stylex'
const s = stylex.create({
  root: { display: 'contents' },
  content: {
    position: 'fixed',
    inset: 'auto',
    margin: 0,
    boxSizing: 'border-box',
    borderWidth: 0,
    width: 'max-content',
    maxWidth: 'min(24rem, 100vw - 16px)',
    maxHeight: 'calc(100dvh - 16px)',
    overflow: 'auto',
    overscrollBehavior: 'contain',
    overflowWrap: 'anywhere',
    borderRadius: 20,
    padding: 14,
    color: 'var(--foreground)',
    fontSize: 'var(--text-sm)',
    fontFamily: 'var(--font-sans)',
    textAlign: 'start',
    lineHeight: 1.5,
  },
})
export const classes = { root: stylex.props(s.root).className, content: stylex.props(s.content).className }
