import * as stylex from '@stylexjs/stylex'

const s = stylex.create({
  toolbar: {
    position: 'fixed',
    inset: 'auto',
    margin: 0,
    padding: 0,
    width: 'max-content',
    maxWidth: 'calc(100vw - 16px)',
    boxSizing: 'border-box',
    borderRadius: 13,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'light-dark(#e6e6e6, #1d1d1d)',
    backgroundColor: 'light-dark(#fff, #111)',
    boxShadow: '0 3px 12px #0002',
    userSelect: 'none',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    fontFamily: 'inherit',
    fontSize: 14,
  },
})
export const classes = { toolbar: stylex.props(s.toolbar).className }
