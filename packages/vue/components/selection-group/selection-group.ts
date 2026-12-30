import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { Button, buttonProps } from '../button/button'
import { classes, connectSelection, performAction, type Side, type Align } from '@kit/core/selection-group'
const Root = defineComponent({
  setup:
    (_, { slots }) =>
    () =>
      h('div', { 'data-selection-group': '' }, slots.default?.()),
})
const Toolbar = defineComponent({
  props: { side: String as PropType<Side>, align: String as PropType<Align> },
  setup(p, { slots }) {
    const toolbar = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectSelection(toolbar.value!)
    })
    onBeforeUnmount(() => release())
    return () =>
      h(
        'div',
        {
          ref: toolbar,
          role: 'toolbar',
          popover: 'manual',
          'data-selection-toolbar': '',
          'data-side': p.side,
          'data-align': p.align,
          'aria-label': 'Selection actions',
          'aria-keyshortcuts': 'Alt+F10',
          class: classes.toolbar,
        },
        slots.default?.(),
      )
  },
})
const Action = defineComponent({
  inheritAttrs: false,
  props: buttonProps,
  emits: { action: (_text: string) => true },
  setup(p, { attrs, emit, slots }) {
    return () =>
      h(
        Button,
        {
          ...attrs,
          ...p,
          href: undefined,
          variant: p.variant ?? 'ghost',
          size: p.size ?? 'sm',
          type: 'button',
          onClick: (e: MouseEvent) => performAction(e, (text) => emit('action', text)),
        },
        slots,
      )
  },
})
export const SelectionGroup = { Root, Toolbar, Action }
