<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectTooltip } from '@kit/core/tooltip'
  let { children, ...rest }: SvelteHTMLElements['span'] = $props()
</script>

<span {...rest} class={[classes.root, rest.class]} {@attach connectTooltip}>{@render children?.()}</span>
