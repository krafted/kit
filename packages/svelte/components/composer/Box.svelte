<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { observeLayout } from '@kit/core/layout'
  let { children, ...rest }: SvelteHTMLElements['div'] = $props()
</script>

<div {...rest} class={['ak-box', rest.class]}>
  <span class="ak-halo" aria-hidden="true" {@attach observeLayout}>
    <span><span class="ak-flare"></span></span>
  </span>{@render children?.()}
</div>
