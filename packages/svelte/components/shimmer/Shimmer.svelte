<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectShimmer, type ShimmerOptions } from '@kit/core/shimmer'
  let { children, speed, ...rest }: SvelteHTMLElements['span'] & ShimmerOptions = $props()
</script>

<span {...rest} class={[classes.root, rest.class]} data-shimmer-speed={speed} {@attach connectShimmer}>
  <span data-shimmer-band=""><span data-shimmer-text="">{@render children?.()}</span></span>
</span>
