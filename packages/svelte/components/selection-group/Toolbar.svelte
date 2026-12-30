<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectSelection, type Placement } from '@kit/core/selection-group'
  let { children, side, align, ...rest }: SvelteHTMLElements['div'] & Placement = $props()
</script>

<div
  {...rest}
  aria-label={rest['aria-label'] ?? 'Selection actions'}
  data-selection-toolbar=""
  data-side={side}
  data-align={align}
  role="toolbar"
  popover="manual"
  aria-keyshortcuts="Alt+F10"
  class={[classes.toolbar, rest.class]}
  {@attach connectSelection}
>
  {@render children?.()}
</div>
