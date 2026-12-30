<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  let { children, ...rest }: SvelteHTMLElements['span'] = $props()
</script>

<span role="button" tabindex="0" {...rest} data-context-trigger="" aria-haspopup="menu"
  >{@render children?.()}</span
>
