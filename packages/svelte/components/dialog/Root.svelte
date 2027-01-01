<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectDialog, type DialogOptions, dialogAttrs } from '@kit/core/dialog'

  let {
    size,
    presentation,
    material,
    scaleSheet,
    scaleBackground,
    closeOnOutsideClick,
    children,
    ...rest
  }: SvelteHTMLElements['div'] & DialogOptions = $props()
</script>

<div
  {...rest}
  {...dialogAttrs({ size, presentation, material, scaleSheet, scaleBackground, closeOnOutsideClick })}
  class={[classes.root, rest.class]}
  {@attach connectDialog}
>
  {@render children?.()}
</div>
