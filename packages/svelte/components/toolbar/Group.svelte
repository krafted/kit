<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes } from '@kit/core/toolbar'
  let { children, ...rest }: SvelteHTMLElements['div'] = $props()
</script>

<div {...rest} role="group" class={[classes.group, rest.class]}>{@render children?.()}</div>
