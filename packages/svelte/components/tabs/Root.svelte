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
    order,
    defaultOrder,
    reorderable,
    onOrderChange,
    onValueChange,
    ...rest
  }: SvelteHTMLElements['div'] & TabsOptions = $props()
  function attach(node: HTMLDivElement) {
    return connectTabs(
      node,
      (value) => onValueChange?.(value),
      (ids) => onOrderChange?.(ids),
    )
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
  data-reorderable={reorderable ? 'true' : undefined}
  data-order={JSON.stringify(order)}
  data-default-order={JSON.stringify(defaultOrder)}
  class={[classes.root, rest.class]}
  {@attach attach}
>
  {@render children?.()}
</div>
