import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { classes, toolbarClass, connectToolbar, type ToolbarOptions } from '@kit/core/toolbar'
const Root = defineComponent({
  props: {
    orientation: { type: String as PropType<ToolbarOptions['orientation']>, default: 'horizontal' },
    size: { type: String as PropType<ToolbarOptions['size']>, default: 'default' },
    material: { type: String as PropType<ToolbarOptions['material']>, default: 'glass' },
  },
  setup(p, { slots }) {
    const root = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectToolbar(root.value!)
    })
    onBeforeUnmount(() => release())
    return () =>
      h(
        'div',
        {
          ref: root,
          role: 'toolbar',
          'aria-orientation': p.orientation,
          'data-size': p.size,
          'data-material': p.material,
          class: toolbarClass(p.material),
        },
        slots.default?.(),
      )
  },
})
const Group = defineComponent({
  setup(_, { slots }) {
    return () => h('div', { role: 'group', class: classes.group }, slots.default?.())
  },
})
const Separator = defineComponent({
  setup() {
    return () => h('span', { 'aria-hidden': 'true', class: classes.separator })
  },
})
export const Toolbar = { Root, Group, Separator }
