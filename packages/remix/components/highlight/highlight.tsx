export { filterAndSort, type Part } from '@kit/core/highlight'
import { highlightClass, resolveParts, type HighlightProps } from '@kit/core/highlight'
import type { Handle } from 'remix/component'
export function Highlight(h: Handle<HighlightProps>) {
  return () => {
    const props = h.props
    return (
      <span>
        {resolveParts(props).map((part, i) =>
          part.match ? (
            <mark class={highlightClass} key={i}>
              {part.text}
            </mark>
          ) : (
            part.text
          ),
        )}
      </span>
    )
  }
}
