import { type PropType, defineComponent, h, onMounted, onBeforeUnmount, ref } from 'vue'
import { classes, connectTruncate, type TruncateOptions } from '@kit/core/truncate'

export const Truncate = defineComponent({
  props: {
    variant: String as PropType<TruncateOptions['variant']>,
    position: String as PropType<TruncateOptions['position']>,
  },
  setup(props, { slots }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectTruncate(root.value!)
    })
    onBeforeUnmount(() => dispose())
    return () =>
      h(
        'span',
        {
          class: classes.root,
          ref: root,
          'data-truncate-variant': props.variant,
          'data-truncate-position': props.position,
        },
        [h('span', { class: classes.track }, [h('span', slots.default?.())])],
      )
  },
})
