<script lang="ts">
  import { Kbd } from '../kbd/kbd'
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { boxClass, observeLayout } from '@kit/core/layout'
  let { children, ...rest }: SvelteHTMLElements['div'] = $props()
</script>

<div {...rest} class={[boxClass, rest.class]}>
  <span class="ak-halo" aria-hidden="true" {@attach observeLayout}>
    <span><span class="ak-flare"></span></span><span class="ak-completion" aria-hidden="true"
      ><span></span><Kbd keys={['Tab']} /></span
    >
  </span>{@render children?.()}
</div>
