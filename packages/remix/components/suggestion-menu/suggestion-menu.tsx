import { ref, type Handle } from 'remix/component'
import { connectSuggestions, type SuggestionOptions } from '@kit/core/suggestion-menu'
export type { Suggestion, SuggestionOptions } from '@kit/core/suggestion-menu'
export function SuggestionMenu(h: Handle<SuggestionOptions>) {
  const attach = ref((node, signal) =>
    signal.addEventListener(
      'abort',
      connectSuggestions(node as HTMLElement, () => h.props),
    ),
  )
  return () => <div mix={[attach]} data-suggestions="" hidden />
}
