<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['div'] = $props()
</script>

<div {...rest} class={['ak-bar', rest.class]}>{@render children?.()}</div>
