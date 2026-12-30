<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['span'] = $props()
</script>

<span {...rest} data-menu-icon="" aria-hidden="true">{@render children?.()}</span>
