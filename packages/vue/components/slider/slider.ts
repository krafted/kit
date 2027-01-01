import { defineComponent, mergeProps, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { connectSlider, sliderClass, thumbClass, type SliderSize } from '@kit/core/slider'
function modelValue(value: number | undefined, fallback: unknown) {
  return value ?? fallback
}
export const Slider = defineComponent({
  inheritAttrs: false,
  props: {
    tooltip: Boolean,
    variant: { type: String as PropType<'default' | 'scrubber'>, default: 'default' },
    size: { type: String as PropType<SliderSize>, default: 'md' },
    stops: Array as PropType<readonly number[]>,
    modelValue: { type: Number, default: undefined },
  },
  emits: ['update:modelValue'],
  setup(props, { attrs, emit }) {
    const root = ref<HTMLElement>()
    let release = () => {}
    onMounted(() => {
      release = connectSlider(root.value!)
    })
    onBeforeUnmount(() => release())
    return () => {
      const { class: cls, style, ...input } = attrs
      const model = props.modelValue === undefined ? {} : { value: props.modelValue }
      return h(
        'span',
        {
          ref: root,
          class: [sliderClass, cls],
          style,
          'data-value-tooltip': String(props.tooltip),
          'data-variant': props.variant,
          'data-size': props.size,
          'data-stops': props.stops?.join(','),
          'data-value': modelValue(props.modelValue, input.value),
        },
        [
          h(
            'input',
            mergeProps(input, {
              ...model,
              type: 'range',
              onInput: (event: Event) =>
                emit('update:modelValue', (event.target as HTMLInputElement).valueAsNumber),
            }),
          ),
          h('span', { class: 'kit-slider-track', 'aria-hidden': true }),
          h('span', { class: thumbClass, 'aria-hidden': true }),
        ],
      )
    }
  },
})
