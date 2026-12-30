import * as stylex from '@stylexjs/stylex'

const s = stylex.create({
  toolbar: {
    position: 'fixed',
    inset: 'auto',
    margin: 0,
    padding: 4,
    columnGap: 9,
    width: 'max-content',
    maxWidth: 'calc(100vw - 16px)',
    boxSizing: 'border-box',
    borderRadius: 13,
    borderWidth: 0,
    borderStyle: 'solid',
    userSelect: 'none',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    fontFamily: 'inherit',
    fontSize: 14,
  },
})
export const classes = { toolbar: stylex.props(s.toolbar).className }
