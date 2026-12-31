export { filterAndSort, type Part } from '@kit/core/highlight'
import { highlightClass, resolveParts, type HighlightProps } from '@kit/core/highlight'
import { h, type FunctionalComponent } from 'vue'
export const Highlight: FunctionalComponent<HighlightProps> = (props) =>
  h(
    'span',
    resolveParts(props).map((part) =>
      part.match ? h('mark', { class: highlightClass }, part.text) : part.text,
    ),
  )
Highlight.props = ['text', 'query', 'parts']
