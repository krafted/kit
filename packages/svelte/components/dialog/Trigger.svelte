<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['button'] = $props()
</script>

<button {...rest} type="button" aria-haspopup="dialog" data-dialog-trigger="">{@render children?.()}</button>
