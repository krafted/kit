<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, type PopoverOptions } from '@kit/core/popover'
  let {
    children,
    side,
    align,
    activation,
    sideOffset,
    alignOffset,
    ...rest
  }: SvelteHTMLElements['span'] & PopoverOptions = $props()
</script>

<span
  {...rest}
  class={[classes.content, rest.class]}
  data-kit-popover=""
  role="region"
  popover="auto"
  data-activation={activation}
  data-side={side}
  data-align={align}
  data-side-offset={sideOffset}
  data-align-offset={alignOffset}><span data-popover-body="">{@render children?.()}</span></span
>
