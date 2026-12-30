import { defineComponent, h, onMounted, onBeforeUnmount, ref } from 'vue'
import { classes, connectQueue, thumbnail } from '@kit/core/queue'
const Root = defineComponent({
  emits: ['reorder'],
  setup(_, { slots, emit }) {
    const root = ref<HTMLElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectQueue(root.value!, (from, to) => emit('reorder', from, to))
    })
    onBeforeUnmount(() => dispose())
    return () =>
      h(
        'div',
        { ref: root, role: 'list', 'aria-label': 'Queued messages', 'data-queue': '', class: classes.root },
        [slots.default?.(), h('span', { 'data-queue-status': '', role: 'status' })],
      )
  },
})
const Item = defineComponent({
  props: { label: { type: String, required: true } },
  setup(p, { slots }) {
    return () =>
      h('div', { role: 'listitem', 'data-queue-item': '', class: classes.item }, [
        h('button', {
          type: 'button',
          'data-queue-handle': '',
          'aria-label': p.label,
          'aria-pressed': 'false',
          'aria-keyshortcuts': 'ArrowUp ArrowDown',
        }),
        slots.default?.(),
      ])
  },
})
const Attachment = defineComponent({
  props: { name: { type: String, required: true }, src: String },
  setup: (p) => () => h('img', thumbnail(p)),
})
export const Queue = { Root, Item, Attachment }
