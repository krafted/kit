<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes } from '@kit/core/menu'
  let { children, side, ...rest }: SvelteHTMLElements['span'] & { side?: 'center' | 'top' | 'bottom' } =
    $props()
</script>

<span
  {...rest}
  class={[classes.content, rest.class]}
  data-side={side}
  data-kit-menu=""
  role="menu"
  popover="auto"
  tabindex={-1}
>
  <span data-menu-list="">{@render children?.()}</span>
</span>
