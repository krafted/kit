<script lang="ts">
  import { classes, type ListOptions } from '@kit/core/tabs'
  import type { HTMLAttributes } from 'svelte/elements'
  let {
    children,
    previousLabel = 'Scroll to previous tabs',
    nextLabel = 'Scroll to next tabs',
    'aria-label': label,
    'aria-labelledby': labelled,
    'aria-describedby': described,
    ...rest
  }: HTMLAttributes<HTMLDivElement> & ListOptions = $props()
</script>

<div data-tabs-strip="">
  <button type="button" data-tabs-scroll="previous" aria-label={previousLabel}></button>
  <div {...rest} data-tabs-list="" class={[classes.list, rest.class]}>
    <div role="tablist" aria-label={label} aria-labelledby={labelled} aria-describedby={described}></div>
    {@render children?.()}
  </div>
  <button type="button" data-tabs-scroll="next" aria-label={nextLabel}></button>
</div>
