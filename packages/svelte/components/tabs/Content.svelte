<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, value, ...rest }: SvelteHTMLElements['div'] & { value: string } = $props()
</script>

<div {...rest} role="tabpanel" hidden={rest.hidden ?? true} tabindex={0} data-value={value}>
  {@render children?.()}
</div>
