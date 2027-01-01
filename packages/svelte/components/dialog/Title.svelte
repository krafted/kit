<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['h2'] = $props()
</script>

<h2 {...rest} data-dialog-title="">{@render children?.()}</h2>
