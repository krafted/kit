<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, placement, connectTrail, type TrailOptions } from '@kit/core/turn-trail'
  let {
    children,
    viewportId,
    onTurnSelect,
    side,
    align,
    label = 'Chat turns',
    ...rest
  }: SvelteHTMLElements['nav'] & TrailOptions = $props()
  const position = $derived(placement({ side, align }))
  function attach(node: HTMLElement) {
    return connectTrail(node, (value) => onTurnSelect?.(value))
  }
</script>

<nav
  {...rest}
  aria-label={rest['aria-label'] ?? label}
  class={[classes.root, rest.class]}
  data-turn-trail=""
  data-viewport={viewportId}
  data-side={position.side}
  data-align={position.align}
  {@attach attach}
>
  {@render children?.()}
</nav>
