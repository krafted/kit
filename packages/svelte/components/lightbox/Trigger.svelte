<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { classes, trigger, type MediaProps } from '@kit/core/lightbox'
  let { src, alt, kind, poster, children, ...props }: HTMLButtonAttributes & MediaProps = $props()
</script>

<button
  type="button"
  {...trigger({ src, alt, kind, poster })}
  {...props}
  class={[classes.trigger, props.class]}>{@render children?.()}</button
>
