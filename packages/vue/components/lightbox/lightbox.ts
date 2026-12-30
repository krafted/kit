import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { classes, connectLightbox, trigger, type MediaProps } from '@kit/core/lightbox'
const Root = defineComponent({
  setup(_, { slots }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectLightbox(root.value!)
    })
    onBeforeUnmount(() => dispose())
    return () => h('span', { role: 'group', class: classes.root, ref: root }, slots.default?.())
  },
})
const Trigger = defineComponent({
  props: {
    src: { type: String, required: true },
    alt: { type: String, required: true },
    poster: String,
    kind: String as PropType<MediaProps['kind']>,
  },
  setup:
    (props, { slots }) =>
    () =>
      h('button', { type: 'button', class: classes.trigger, ...trigger(props) }, slots.default?.()),
})
export const Lightbox = { Root, Trigger }
