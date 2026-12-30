import { Menu } from '../menu/menu'
import { defineComponent, h } from 'vue'
const Trigger = defineComponent({
  inheritAttrs: false,
  setup(_, ctx) {
    return () =>
      h(
        'span',
        { tabindex: 0, role: 'button', ...ctx.attrs, 'aria-haspopup': 'menu', 'data-context-trigger': '' },
        ctx.slots.default?.(),
      )
  },
})
export const ContextMenu = { ...Menu, Trigger }
