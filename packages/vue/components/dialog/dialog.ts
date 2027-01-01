import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { classes, connectDialog, type DialogOptions, dialogAttrs } from '@kit/core/dialog'
const Root = defineComponent({
  props: {
    size: String as PropType<DialogOptions['size']>,
    presentation: String as PropType<DialogOptions['presentation']>,
    material: String as PropType<DialogOptions['material']>,
    scaleSheet: Boolean,
    scaleBackground: Boolean,
    closeOnOutsideClick: { type: Boolean, default: true },
  },
  setup(p, { slots }) {
    const el = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectDialog(el.value!)
    })
    onBeforeUnmount(() => release())
    return () => h('div', { ref: el, class: classes.root, ...dialogAttrs(p) }, slots.default?.())
  },
})
const Trigger = defineComponent({
  setup(_, { slots }) {
    return () =>
      h('button', { type: 'button', 'aria-haspopup': 'dialog', 'data-dialog-trigger': '' }, slots.default?.())
  },
})
const Content = defineComponent({
  setup(_, { slots }) {
    return () =>
      h('dialog', { 'data-dialog-content': '' }, [
        h('div', { 'data-dialog-grip': '', 'aria-hidden': 'true' }),
        h('div', { 'data-dialog-edge': '', 'aria-hidden': 'true' }),
        slots.default?.(),
      ])
  },
})
const Title = defineComponent({
  setup(_, { slots }) {
    return () => h('h2', { 'data-dialog-title': '' }, slots.default?.())
  },
})
const Description = defineComponent({
  setup(_, { slots }) {
    return () => h('p', { 'data-dialog-description': '' }, slots.default?.())
  },
})
const Close = defineComponent({
  setup(_, { slots }) {
    return () => h('button', { type: 'button', 'data-dialog-close': '' }, slots.default?.())
  },
})
export const Dialog = { Root, Trigger, Content, Title, Description, Close }
