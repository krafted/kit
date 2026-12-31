import '../../theme.css'
import { highlightParts, type Part } from '../../lib/fuzzy'
import './highlight.gen.css'
export { highlightClass } from './highlight.gen'
export { filterAndSort, type Part } from '../../lib/fuzzy'
export type HighlightProps = { text?: string; query?: string; parts?: readonly Part[] }
export function resolveParts({ text = '', query, parts }: HighlightProps) {
  return parts ?? highlightParts(text, query)
}
