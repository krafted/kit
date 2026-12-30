<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['span'] = $props()
</script>

<span {...rest} data-tabs-badge="">{@render children?.()}</span>
