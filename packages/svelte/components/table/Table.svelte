<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectTable, type TableOptions } from '@kit/core/table'
  let { density, highlight, children, ...rest }: SvelteHTMLElements['table'] & TableOptions = $props()
</script>

<table
  {...rest}
  class={[classes.root, rest.class]}
  data-table=""
  data-density={density}
  data-highlight={highlight}
  {@attach connectTable}
>
  {@render children?.()}
</table>
