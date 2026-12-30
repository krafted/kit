const marks = {
  aster: (
    <g fill="#bcabff">
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <ellipse key={angle} cx="12" cy="5" rx="2.8" ry="4.4" transform={`rotate(${angle} 12 12)`} />
      ))}
    </g>
  ),
  ember: (
    <g>
      <path fill="#ffb16f" d="M2 9 11 1v12z" />
      <path fill="#ff805e" d="M22 9 13 1v12z" />
      <path fill="#ff9869" d="m3 11 8 4v8z" />
      <path fill="#ffca84" d="m21 11-8 4v8z" />
    </g>
  ),
  cedar: (
    <g fill="#79d6c4">
      <path d="M12 1 3 10l9-4 9 4z" />
      <path d="M12 8 2 16l10-3.5L22 16z" opacity=".85" />
      <path d="M12 15 1 22l11-2.5L23 22z" opacity=".7" />
    </g>
  ),
}
export type Mark = keyof typeof marks
export function ModelLogo({ mark }: { mark: Mark }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" data-model-logo={mark}>
      {marks[mark]}
    </svg>
  )
}
