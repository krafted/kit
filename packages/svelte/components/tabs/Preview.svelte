<script lang="ts">
  import { classes } from '@kit/core/tabs'
  import type { SvelteHTMLElements } from 'svelte/elements'

  let { children, ...rest }: SvelteHTMLElements['div'] = $props()
</script>

<div {...rest} role="tooltip" data-tabs-preview="" popover="manual" class={[classes.preview, rest.class]}>
  <div data-preview-label>{@render children?.()}</div>
</div>
