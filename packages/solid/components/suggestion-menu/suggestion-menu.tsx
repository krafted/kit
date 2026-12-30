import { onMount, onCleanup } from 'solid-js'
import { connectSuggestions, type SuggestionOptions } from '@kit/core/suggestion-menu'
export type { Suggestion, SuggestionOptions } from '@kit/core/suggestion-menu'
export function SuggestionMenu(props: SuggestionOptions) {
  let root!: HTMLDivElement
  onMount(() => onCleanup(connectSuggestions(root, () => props)))
  return <div ref={(node) => (root = node)} data-suggestions="" hidden />
}
