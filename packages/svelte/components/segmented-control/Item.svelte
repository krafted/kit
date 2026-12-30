<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes } from '@kit/core/segmented-control'
  let { children, ...rest }: SvelteHTMLElements['button'] & { value: string } = $props()
</script>

<button
  aria-checked="false"
  tabindex="-1"
  {...rest}
  type="button"
  role="radio"
  class={[classes.item, rest.class]}>{@render children?.()}</button
>
