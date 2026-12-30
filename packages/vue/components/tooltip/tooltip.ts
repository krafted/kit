import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { classes, connectTooltip, type TooltipOptions } from '@kit/core/tooltip'
const Root = defineComponent({
  setup(_, { slots }) {
    const root = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectTooltip(root.value!)
    })
    onBeforeUnmount(() => release())
    return () => h('span', { ref: root, class: classes.root }, slots.default?.())
  },
})
const Content = defineComponent({
  props: {
    side: String as PropType<TooltipOptions['side']>,
    align: String as PropType<TooltipOptions['align']>,
    sideOffset: Number,
    alignOffset: Number,
  },
  setup(p, { slots }) {
    return () =>
      h(
        'span',
        {
          class: classes.content,
          'data-kit-tip': '',
          role: 'tooltip',
          popover: 'manual',
          'data-side': p.side,
          'data-align': p.align,
          'data-side-offset': p.sideOffset,
          'data-align-offset': p.alignOffset,
        },
        [h('span', { 'data-tip-label': '' }, slots.default?.())],
      )
  },
})
export const Tooltip = { Root, Content }
