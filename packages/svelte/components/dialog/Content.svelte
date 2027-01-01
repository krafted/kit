<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['dialog'] = $props()
</script>

<dialog {...rest} data-dialog-content="">
  <div data-dialog-grip="" aria-hidden="true"></div>
  <div data-dialog-edge="" aria-hidden="true"></div>
  {@render children?.()}
</dialog>
