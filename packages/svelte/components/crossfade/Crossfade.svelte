<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectCrossfade, type CrossfadeOptions } from '@kit/core/crossfade'
  let { children, duration, ...rest }: SvelteHTMLElements['span'] & CrossfadeOptions = $props()
</script>

<span
  {...rest}
  class={[classes.root, rest.class]}
  data-crossfade-duration={duration}
  {@attach connectCrossfade}
>
  <span data-crossfade-current="">{@render children?.()}</span>
</span>
