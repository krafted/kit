import { defineComponent, h, onMounted, onBeforeUnmount, ref } from 'vue'
import { classes, connectCrossfade } from '@kit/core/crossfade'

export const Crossfade = defineComponent({
  props: { duration: Number },
  setup(props, { slots }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectCrossfade(root.value!)
    })
    onBeforeUnmount(() => dispose())
    return () =>
      h(
        'span',
        { ref: root, class: classes.root, 'data-crossfade-duration': props.duration },
        h('span', { 'data-crossfade-current': '' }, slots.default?.()),
      )
  },
})
