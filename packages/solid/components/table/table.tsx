import { onMount, onCleanup, splitProps, type JSX } from 'solid-js'
import { classes, connectTable, type TableOptions } from '@kit/core/table'
export function Table(props: JSX.IntrinsicElements['table'] & TableOptions) {
  const [local, rest] = splitProps(props, ['density', 'highlight', 'class'])
  let table!: HTMLTableElement
  onMount(() => onCleanup(connectTable(table)))
  return (
    <table
      {...rest}
      data-table=""
      data-density={local.density}
      data-highlight={local.highlight}
      class={[classes.root, local.class].join(' ')}
      ref={(el) => {
        table = el
      }}
    />
  )
}
