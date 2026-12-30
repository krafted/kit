<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, type TooltipOptions } from '@kit/core/tooltip'
  let {
    children,
    side,
    align,
    sideOffset,
    alignOffset,
    ...rest
  }: SvelteHTMLElements['span'] & TooltipOptions = $props()
</script>

<span
  {...rest}
  class={[classes.content, rest.class]}
  data-kit-tip=""
  role="tooltip"
  popover="manual"
  data-side={side}
  data-align={align}
  data-side-offset={sideOffset}
  data-align-offset={alignOffset}><span data-tip-label="">{@render children?.()}</span></span
>
