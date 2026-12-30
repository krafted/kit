<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectMenu } from '@kit/core/menu'
  let { children, ...rest }: SvelteHTMLElements['span'] = $props()
</script>

<span {...rest} class={[classes.root, rest.class]} {@attach connectMenu}>{@render children?.()}</span>
