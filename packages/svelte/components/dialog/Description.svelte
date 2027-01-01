<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['p'] = $props()
</script>

<p {...rest} data-dialog-description="">{@render children?.()}</p>
