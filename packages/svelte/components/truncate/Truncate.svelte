<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectTruncate } from '@kit/core/truncate'
  let { children, ...rest }: SvelteHTMLElements['span'] = $props()
</script>

<span {...rest} class={[classes.root, rest.class]} {@attach connectTruncate}>
  <span class={classes.track}><span>{@render children?.()}</span></span>
</span>
