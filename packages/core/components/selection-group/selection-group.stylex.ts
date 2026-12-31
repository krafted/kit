import * as stylex from '@stylexjs/stylex'

const s = stylex.create({
  toolbar: {
    position: 'fixed',
    inset: 'auto',
    margin: 0,
    padding: 'var(--selection-inset)',
    columnGap: 9,
    width: 'max-content',
    maxWidth: 'calc(100vw - 16px)',
    boxSizing: 'border-box',
    borderRadius: 'calc(var(--selection-action-radius) + var(--selection-inset))',
    borderWidth: 0,
    borderStyle: 'solid',
    userSelect: 'none',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-sm)',
  },
})
export const classes = { toolbar: stylex.props(s.toolbar).className }
