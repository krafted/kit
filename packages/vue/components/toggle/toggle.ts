import { defineComponent, mergeProps, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { connectToggle, toggleClass, thumbClass, type ToggleSize } from '@kit/core/toggle'
export const Toggle = defineComponent({
  inheritAttrs: false,
  props: {
    size: { type: String as PropType<ToggleSize>, default: 'md' },
    modelValue: { type: Boolean, default: undefined },
  },
  emits: ['update:modelValue'],
  setup(props, { attrs, emit }) {
    const root = ref<HTMLElement>()
    let release = () => {}
    onMounted(() => {
      release = connectToggle(root.value!)
    })
    onBeforeUnmount(() => release())
    return () => {
      const { class: cls, style, ...input } = attrs
      const model = props.modelValue === undefined ? {} : { checked: props.modelValue }
      return h('span', { ref: root, class: [toggleClass, cls], style, 'data-size': props.size }, [
        h(
          'input',
          mergeProps(input, {
            ...model,
            type: 'checkbox',
            role: 'switch',
            onInput: (event: Event) => emit('update:modelValue', (event.target as HTMLInputElement).checked),
          }),
        ),
        h('span', { class: thumbClass, 'aria-hidden': true }),
      ])
    }
  },
})
