<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['button'] = $props()
</script>

<button {...rest} type="button" data-dialog-close="">{@render children?.()}</button>
