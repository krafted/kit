<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectTabs, type TabsOptions } from '@kit/core/tabs'
  let {
    children,
    value,
    defaultValue,
    variant,
    orientation,
    scrollMode,
    onValueChange,
    ...rest
  }: SvelteHTMLElements['div'] & TabsOptions = $props()
  function attach(node: HTMLDivElement) {
    return connectTabs(node, (value) => onValueChange?.(value))
  }
</script>

<div
  {...rest}
  data-tabs=""
  data-value={value}
  data-default={defaultValue}
  data-tabs-variant={variant}
  data-orientation={orientation}
  data-scroll-mode={scrollMode}
  class={[classes.root, rest.class]}
  {@attach attach}
>
  {@render children?.()}
</div>
