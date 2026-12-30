<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['button'] = $props()
</script>

<button
  {...rest}
  type="button"
  tabindex={-1}
  data-tabs-close=""
  aria-label={rest['aria-label'] ?? 'Close tab'}
>
  {@render children?.()}
</button>
