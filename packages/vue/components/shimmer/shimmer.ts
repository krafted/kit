import { defineComponent, h, onMounted, onBeforeUnmount, ref } from 'vue'
import { classes, connectShimmer } from '@kit/core/shimmer'

export const Shimmer = defineComponent({
  props: { speed: Number },
  setup(props, { slots }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectShimmer(root.value!)
    })
    onBeforeUnmount(() => dispose())
    return () =>
      h(
        'span',
        { ref: root, class: classes.root, 'data-shimmer-speed': props.speed },
        h('span', { 'data-shimmer-band': '' }, h('span', { 'data-shimmer-text': '' }, slots.default?.())),
      )
  },
})
