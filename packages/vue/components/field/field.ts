import { defineComponent, h, type PropType } from 'vue'
import { fieldClass, type FieldOptions } from '@kit/core/field'
export const Field = defineComponent({
  props: { size: String as PropType<FieldOptions['size']> },
  setup(props, { slots }) {
    return () => h('div', { class: fieldClass(props) }, slots.default?.())
  },
})
