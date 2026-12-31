export const image =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64"><rect width="96" height="64" fill="cornflowerblue"/></svg>',
  )
export type Move = (from: number, to: number) => void
