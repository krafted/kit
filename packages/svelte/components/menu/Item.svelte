<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes } from '@kit/core/menu'
  let { children, intent, ...rest }: SvelteHTMLElements['button'] & { intent?: 'default' | 'destructive' } =
    $props()
</script>

<button
  {...rest}
  type="button"
  data-intent={intent}
  role={rest.role ?? 'menuitem'}
  class={[classes.item, rest.class]}
  tabindex={-1}
>
  {@render children?.()}
</button>
