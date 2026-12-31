import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { classes, connectTable, type TableOptions } from '@kit/core/table'
export const Table = defineComponent({
  props: {
    density: String as PropType<TableOptions['density']>,
    highlight: String as PropType<TableOptions['highlight']>,
  },
  setup(p, { slots }) {
    const table = ref<HTMLTableElement>()
    let dispose: () => void
    onMounted(() => {
      dispose = connectTable(table.value!)
    })
    onBeforeUnmount(() => dispose())
    return () =>
      h(
        'table',
        {
          ref: table,
          class: classes.root,
          'data-table': '',
          'data-density': p.density,
          'data-highlight': p.highlight,
        },
        slots.default?.(),
      )
  },
})
