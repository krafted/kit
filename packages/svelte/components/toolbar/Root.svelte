<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { toolbarClass, connectToolbar, type ToolbarOptions } from '@kit/core/toolbar'
  let {
    orientation = 'horizontal',
    material = 'glass',
    size = 'default',
    children,
    ...rest
  }: SvelteHTMLElements['div'] & ToolbarOptions = $props()
</script>

<div
  {...rest}
  role="toolbar"
  aria-orientation={orientation}
  data-size={size}
  data-material={material}
  class={[toolbarClass(material), rest.class]}
  {@attach connectToolbar}
>
  {@render children?.()}
</div>
