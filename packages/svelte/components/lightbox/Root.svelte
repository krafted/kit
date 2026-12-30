<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { classes, connectLightbox } from '@kit/core/lightbox'
  let { children, ...props }: HTMLAttributes<HTMLSpanElement> = $props()
</script>

<span role="group" {...props} class={[classes.root, props.class]} {@attach connectLightbox}
  >{@render children?.()}</span
>
