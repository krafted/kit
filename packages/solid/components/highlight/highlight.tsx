export { filterAndSort, type Part } from '@kit/core/highlight'
import { highlightClass, resolveParts, type HighlightProps } from '@kit/core/highlight'
export function Highlight(props: HighlightProps) {
  return (
    <span>
      {resolveParts(props).map((part) =>
        part.match ? <mark class={highlightClass}>{part.text}</mark> : part.text,
      )}
    </span>
  )
}
