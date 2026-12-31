import { defineComponent, h, ref, onMounted, onBeforeUnmount, type PropType } from 'vue'
import { classes, connectTrail, type Side, type Align } from '@kit/core/turn-trail'
const Root = defineComponent({
  props: {
    viewportId: { type: String, required: true },
    side: { type: String as PropType<Side>, default: 'left' },
    align: { type: String as PropType<Align>, default: 'center' },
    label: { type: String, default: 'Chat turns' },
  },
  emits: { turnSelect: (_value: string) => true },
  setup(p, { slots, emit }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectTrail(root.value!, (value) => emit('turnSelect', value))
    })
    onBeforeUnmount(() => dispose())
    return () =>
      h(
        'nav',
        {
          ref: root,
          class: classes.root,
          'aria-label': p.label,
          'data-turn-trail': '',
          'data-viewport': p.viewportId,
          'data-side': p.side,
          'data-align': p.align,
        },
        slots.default?.(),
      )
  },
})
const Segment = defineComponent({
  props: { value: { type: String, required: true }, label: { type: String, required: true }, size: Number },
  setup(p, { slots }) {
    return () =>
      h(
        'button',
        {
          type: 'button',
          'aria-label': p.label,
          class: classes.segment,
          'data-value': p.value,
          'data-size': p.size,
        },
        [
          h('span', { popover: 'manual', class: classes.preview, dir: 'auto' }, [
            h('span', { 'data-preview-label': '' }, slots.default?.() ?? p.label),
          ]),
        ],
      )
  },
})
export const TurnTrail = { Root, Segment }
