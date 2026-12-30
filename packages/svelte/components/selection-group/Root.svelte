<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['div'] = $props()
</script>

<div {...rest} data-selection-group="">{@render children?.()}</div>
