<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectSegments, type SegmentOptions } from '@kit/core/segmented-control'
  let { value, defaultValue, onValueChange, children, ...rest }: SvelteHTMLElements['div'] & SegmentOptions =
    $props()
  function attach(node: HTMLDivElement) {
    return connectSegments(node, (v) => onValueChange?.(v))
  }
</script>

<div
  {...rest}
  role="radiogroup"
  data-segments=""
  data-default={defaultValue}
  data-value={value}
  class={[classes.root, rest.class]}
  {@attach attach}
>
  {@render children?.()}
</div>
