import { defineComponent, h, onBeforeUnmount, onMounted, ref } from 'vue'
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
  setup:
    (_, { slots }) =>
    () =>
      h('button', { type: 'button', class: classes.trigger, 'aria-haspopup': 'menu' }, slots.default?.()),
})
const Content = defineComponent({
  props: { side: String },
  setup:
    (p, { slots }) =>
    () =>
      h(
        'span',
        { class: classes.content, role: 'menu', popover: 'auto', tabindex: -1, 'data-side': p.side },
        slots.default?.(),
      ),
})
const Item = defineComponent({
  setup:
    (_, { slots }) =>
    () =>
      h('button', { type: 'button', class: classes.item, role: 'menuitem', tabindex: -1 }, slots.default?.()),
})
const RadioItem = defineComponent({
  props: { checked: Boolean },
  setup:
    (p, { slots }) =>
    () =>
      h(Item, { role: 'menuitemradio', 'aria-checked': p.checked }, slots),
})
const Separator = () => h('span', { role: 'separator', class: classes.separator })
export const Menu = { Root, Trigger, Content, Item, RadioItem, Separator }
