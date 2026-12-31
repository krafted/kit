<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectPopover } from '@kit/core/popover'
  let { children, ...rest }: SvelteHTMLElements['span'] = $props()
</script>

<span {...rest} class={[classes.root, rest.class]} {@attach connectPopover}>{@render children?.()}</span>
