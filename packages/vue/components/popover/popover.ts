import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { classes, connectPopover, type PopoverOptions } from '@kit/core/popover'
const Root = defineComponent({
  setup(_, { slots }) {
    const root = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectPopover(root.value!)
    })
    onBeforeUnmount(() => release())
    return () => h('span', { ref: root, class: classes.root }, slots.default?.())
  },
})
const Content = defineComponent({
  props: {
    side: String as PropType<PopoverOptions['side']>,
    align: String as PropType<PopoverOptions['align']>,
    activation: String as PropType<PopoverOptions['activation']>,
    sideOffset: Number,
    alignOffset: Number,
  },
  setup(p, { slots }) {
    return () =>
      h(
        'span',
        {
          class: classes.content,
          'data-kit-popover': '',
          role: 'region',
          popover: 'auto',
          'data-side': p.side,
          'data-align': p.align,
          'data-activation': p.activation,
          'data-side-offset': p.sideOffset,
          'data-align-offset': p.alignOffset,
        },
        [h('span', { 'data-popover-body': '' }, slots.default?.())],
      )
  },
})
export const Popover = { Root, Content }
