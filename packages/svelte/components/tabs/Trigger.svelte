<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes } from '@kit/core/tabs'
  import { Truncate } from '../truncate/truncate'
  let { children, value, ...rest }: SvelteHTMLElements['button'] & { value: string } = $props()
</script>

<button
  {...rest}
  type="button"
  data-value={value}
  role="tab"
  aria-selected={rest['aria-selected'] ?? false}
  class={[classes.trigger, rest.class]}
>
  <Truncate>{@render children?.()}</Truncate>
</button>
