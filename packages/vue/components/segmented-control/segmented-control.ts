import { defineComponent, h, onMounted, onBeforeUnmount, ref } from 'vue'
import { classes, segmentClass, connectSegments } from '@kit/core/segmented-control'
const Root = defineComponent({
  props: {
    material: String as import('vue').PropType<'flat' | 'glass'>,
    value: String,
    defaultValue: String,
  },
  emits: ['valueChange'],
  setup(props, { slots, emit }) {
    const root = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectSegments(root.value!, (v) => emit('valueChange', v))
    })
    onBeforeUnmount(() => release())
    return () =>
      h(
        'div',
        {
          ref: root,
          role: 'radiogroup',
          'data-segments': '',
          'data-default': props.defaultValue,
          'data-value': props.value,
          class: segmentClass(props.material),
        },
        slots.default?.(),
      )
  },
})
const Item = defineComponent({
  props: { value: { type: String, required: true } },
  setup(props, { slots }) {
    return () =>
      h(
        'button',
        {
          type: 'button',
          role: 'radio',
          tabindex: -1,
          'aria-checked': false,
          value: props.value,
          class: classes.item,
        },
        slots.default?.(),
      )
  },
})
export const SegmentedControl = { Root, Item }
