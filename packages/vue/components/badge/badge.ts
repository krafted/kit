import { defineComponent, h, type PropType } from 'vue'
import { badgeVariants, type BadgeOptions } from '@kit/core/badge'
export const Badge = defineComponent({
  props: { variant: String as PropType<BadgeOptions['variant']> },
  setup(props, { slots }) {
    return () => h('span', { class: badgeVariants(props) }, slots.default?.())
  },
})
