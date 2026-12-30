<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectTruncate, type TruncateOptions } from '@kit/core/truncate'
  let { children, variant, position, ...rest }: SvelteHTMLElements['span'] & TruncateOptions = $props()
</script>

<span
  {...rest}
  data-truncate-variant={variant}
  data-truncate-position={position}
  class={[classes.root, rest.class]}
  {@attach connectTruncate}
>
  <span class={classes.track}><span>{@render children?.()}</span></span>
</span>
