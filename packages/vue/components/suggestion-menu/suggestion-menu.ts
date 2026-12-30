import { defineComponent, h, ref, onMounted, onBeforeUnmount, type PropType } from 'vue'
import { connectSuggestions, type SuggestionOptions } from '@kit/core/suggestion-menu'
export type { Suggestion, SuggestionOptions } from '@kit/core/suggestion-menu'
export const SuggestionMenu = defineComponent({
  props: {
    items: { type: Array as PropType<SuggestionOptions['items']>, required: true },
    label: String,
    emptyText: String,
    onSelect: Function as PropType<SuggestionOptions['onSelect']>,
    onTokenClick: Function as PropType<SuggestionOptions['onTokenClick']>,
  },
  setup(props) {
    const root = ref<HTMLDivElement>()
    let release = () => {}
    onMounted(() => {
      release = connectSuggestions(root.value!, () => props)
    })
    onBeforeUnmount(() => release())
    return () => h('div', { ref: root, 'data-suggestions': '', hidden: true })
  },
})
