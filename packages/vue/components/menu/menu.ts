import { defineComponent, h, onBeforeUnmount, onMounted, ref } from 'vue'
import { Button, buttonProps } from '../button/button'
import { classes, connectMenu } from '@kit/core/menu'
const Root = defineComponent({
  setup(_, { slots }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectMenu(root.value!)
    })
    onBeforeUnmount(() => dispose())
    return () => h('span', { class: classes.root, ref: root }, slots.default?.())
  },
})
const Trigger = defineComponent({
  inheritAttrs: false,
  props: buttonProps,
  setup:
    (props, { attrs, slots }) =>
    () =>
      h(Button, { ...attrs, ...props, href: undefined, type: 'button', 'aria-haspopup': 'menu' }, slots),
})
const Content = defineComponent({
  props: { side: String },
  setup:
    (p, { slots }) =>
    () =>
      h(
        'span',
        {
          class: classes.content,
          'data-kit-menu': '',
          role: 'menu',
          popover: 'auto',
          tabindex: -1,
          'data-side': p.side,
        },
        h('span', { 'data-menu-list': '' }, slots.default?.()),
      ),
})
const Icon = defineComponent({
  setup:
    (_, { slots }) =>
    () =>
      h('span', { 'data-menu-icon': '', 'aria-hidden': 'true' }, slots.default?.()),
})
const Item = defineComponent({
  props: { intent: String },
  setup:
    (props, { slots }) =>
    () =>
      h(
        'button',
        { type: 'button', class: classes.item, 'data-intent': props.intent, role: 'menuitem', tabindex: -1 },
        slots.default?.(),
      ),
})
const RadioItem = defineComponent({
  props: { checked: Boolean },
  setup:
    (p, { slots }) =>
    () =>
      h(Item, { role: 'menuitemradio', 'aria-checked': p.checked }, slots),
})
const Separator = () => h('span', { role: 'separator', class: classes.separator })
export const Menu = { Root, Trigger, Content, Icon, Item, RadioItem, Separator }
