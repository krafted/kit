import { type Handle, type Props, ref } from 'remix/component'
import { classes, connectTable, type TableOptions } from '@kit/core/table'
export function Table(h: Handle<Props<'table'> & TableOptions>) {
  const attach = ref((node, signal) =>
    signal.addEventListener('abort', connectTable(node as HTMLTableElement)),
  )
  return () => {
    const { density, highlight, class: cls, ...p } = h.props
    return (
      <table
        {...p}
        mix={[p.mix, attach]}
        data-table=""
        data-density={density}
        data-highlight={highlight}
        class={[classes.root, cls].join(' ')}
      />
    )
  }
}
