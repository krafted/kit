export { filterAndSort, type Part } from '@kit/core/highlight'
import { highlightClass, resolveParts, type HighlightProps } from '@kit/core/highlight'
export function Highlight(props: HighlightProps) {
  return (
    <span>
      {resolveParts(props).map((part, i) =>
        part.match ? (
          <mark className={highlightClass} key={i}>
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </span>
  )
}
