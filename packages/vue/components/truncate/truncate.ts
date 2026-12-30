import { defineComponent, h, onMounted, onBeforeUnmount, ref } from 'vue'
import { classes, connectTruncate } from '@kit/core/truncate'

export const Truncate = defineComponent({
  setup(_, { slots }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectTruncate(root.value!)
    })
    onBeforeUnmount(() => dispose())
    return () =>
      h('span', { class: classes.root, ref: root }, [
        h('span', { class: classes.track }, [h('span', slots.default?.())]),
      ])
  },
})
