import {
  h,
  defineComponent,
  ref,
  shallowRef,
  onMounted,
  onBeforeUnmount,
  watchEffect,
  type PropType,
  type VNodeChild,
} from 'vue'
import {
  CommandModel,
  classes,
  commandClass,
  commandLabel,
  fieldProps,
  rowProps,
  backLabel,
  badgeVariant,
  type CommandOptions,
  type CommandItem,
  type Row,
} from '@kit/core/command'
import { Kbd } from '../kbd/kbd'
import { Badge } from '../badge/badge'
export type { CommandOptions, CommandItem, CommandSearch } from '@kit/core/command'
export const Command = defineComponent({
  props: {
    items: { type: Array as PropType<CommandOptions['items']>, required: true },
    label: String,
    placeholder: String,
    backLabel: String,
    emptyText: String,
    errorText: String,
    search: Function as PropType<CommandOptions['search']>,
    onSelect: Function as PropType<CommandOptions['onSelect']>,
    onDismiss: Function as PropType<CommandOptions['onDismiss']>,
  },
  setup(props, { slots }) {
    const model = new CommandModel({ ...props })
    const root = ref<HTMLDivElement>()
    const state = shallowRef(model.view)
    let release: () => void
    onMounted(() => {
      release = model.connect(root.value!, () => (state.value = model.view))
    })
    onBeforeUnmount(() => release())
    watchEffect(() => model.configure({ ...props }))
    return () => {
      const view = state.value
      return h('div', { ref: root, 'data-command': '', class: commandClass() }, [
        h('div', { 'data-command-bar': '' }, [
          view.parent &&
            h('button', { type: 'button', 'data-command-back': '', 'aria-label': backLabel(props) }, '←'),
          h('input', { ...fieldProps(props, view), autocomplete: 'off' }),
          view.loading && h('span', { 'data-command-spinner': '', 'aria-hidden': true }),
        ]),
        h(
          'div',
          {
            'data-command-list': '',
            'data-scroll-mode': 'buttons',
            class: classes.list,
            role: 'listbox',
            'aria-label': commandLabel(props),
            'aria-busy': view.loading,
          },
          view.rows.map((row, i) => option(row, i, slots.icon?.({ item: row.item }))),
        ),
        h('div', { role: 'status' }, view.message),
      ])
    }
  },
})
function option({ item, parts, heading }: Row, index: number, icon: VNodeChild) {
  return [
    heading && h('div', { 'data-command-heading': '', role: 'presentation' }, heading),
    h(
      'div',
      { class: classes.row, role: 'option', key: item.id, 'aria-selected': false, ...rowProps(item, index) },
      [
        icon && h('span', { 'data-command-icon': '', 'aria-hidden': true }, [icon]),
        h(
          'span',
          { 'data-command-label': '' },
          parts.map((part) => (part.match ? h('mark', part.text) : part.text)),
        ),
        ...metadata(item),
      ],
    ),
  ]
}
function metadata(item: CommandItem) {
  return [
    item.badge != null && h(Badge, { variant: badgeVariant(item) }, () => item.badge),
    item.detail && h('span', { 'data-command-detail': '' }, item.detail),
    keys(item),
  ]
}
function keys(item: CommandItem) {
  if (item.shortcut) return h(Kbd, { keys: item.shortcut })
}
