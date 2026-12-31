import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { classes, connectTabs, type TabsOptions } from '@kit/core/tabs'
import { Truncate } from '../truncate/truncate'
const Root = defineComponent({
  props: {
    value: String,
    reorderable: Boolean,
    order: Array as PropType<readonly string[]>,
    defaultOrder: Array as PropType<readonly string[]>,
    defaultValue: String,
    variant: String as PropType<TabsOptions['variant']>,
    orientation: String as PropType<TabsOptions['orientation']>,
    scrollMode: String as PropType<TabsOptions['scrollMode']>,
  },
  emits: ['valueChange', 'orderChange'],
  setup(p, { emit, slots }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectTabs(
        root.value!,
        (v) => emit('valueChange', v),
        (ids) => emit('orderChange', ids),
      )
    })
    onBeforeUnmount(() => dispose())
    return () =>
      h(
        'div',
        {
          ref: root,
          class: classes.root,
          'data-tabs': '',
          'data-value': p.value,
          'data-default': p.defaultValue,
          'data-tabs-variant': p.variant,
          'data-orientation': p.orientation,
          'data-scroll-mode': p.scrollMode,
          'data-reorderable': p.reorderable ? 'true' : undefined,
          'data-order': JSON.stringify(p.order),
          'data-default-order': JSON.stringify(p.defaultOrder),
        },
        slots.default?.(),
      )
  },
})
const List = defineComponent({
  inheritAttrs: false,
  props: {
    ariaLabel: String,
    ariaLabelledby: String,
    ariaDescribedby: String,
    previousLabel: { type: String, default: 'Scroll to previous tabs' },
    nextLabel: { type: String, default: 'Scroll to next tabs' },
  },
  setup(p, { attrs, slots }) {
    return () =>
      h('div', { 'data-tabs-strip': '' }, [
        h('button', {
          type: 'button',
          'data-tabs-scroll': 'previous',
          'aria-label': p.previousLabel,
        }),
        h(
          'div',
          {
            'data-tabs-list': '',
            ...attrs,
            class: [classes.list, attrs.class],
          },
          [
            h('div', {
              role: 'tablist',
              'aria-label': p.ariaLabel,
              'aria-labelledby': p.ariaLabelledby,
              'aria-describedby': p.ariaDescribedby,
            }),
            slots.default?.(),
          ],
        ),
        h('button', {
          type: 'button',
          'data-tabs-scroll': 'next',
          'aria-label': p.nextLabel,
        }),
      ])
  },
})
const value = { type: String, required: true } as const
const Trigger = defineComponent({
  props: { value },
  setup(p, { slots }) {
    return () =>
      h('button', { type: 'button', role: 'tab', 'data-value': p.value, class: classes.trigger }, [
        h(Truncate, null, slots),
      ])
  },
})
const Content = defineComponent({
  props: { value },
  setup(p, { slots }) {
    return () =>
      h('div', { role: 'tabpanel', tabindex: 0, hidden: true, 'data-value': p.value }, slots.default?.())
  },
})
function part(tag: string, attrs: Record<string, unknown>) {
  return defineComponent({
    setup(_, { slots }) {
      return () => h(tag, attrs, slots.default?.())
    },
  })
}
const Close = part('button', {
  type: 'button',
  tabindex: -1,
  'data-tabs-close': '',
  'aria-label': 'Close tab',
})
const Item = part('div', { role: 'presentation', 'data-tabs-item': '' })
const Bar = part('div', { 'data-tabs-bar': '' })
const Preview = defineComponent({
  setup(_, { slots }) {
    return () =>
      h(
        'div',
        {
          popover: 'manual',
          role: 'tooltip',
          'data-tabs-preview': '',
          class: classes.preview,
        },
        [h('div', { 'data-preview-label': '' }, slots.default?.())],
      )
  },
})
const Badge = part('span', { 'data-tabs-badge': '' })
export const Tabs = { Root, Bar, List, Item, Trigger, Badge, Close, Preview, Content }
