import { glassClass, connectGlass } from '@kit/core/glass'
import { defineComponent, h, ref, onMounted, onBeforeUnmount } from 'vue'
export const Glass = defineComponent({
  setup(_, { slots }) {
    const root = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectGlass(root.value!)
    })
    onBeforeUnmount(() => release())
    return () => h('div', { ref: root, class: glassClass }, slots.default?.())
  },
})
