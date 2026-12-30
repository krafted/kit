<script lang="ts">
  import { badgeVariants, type BadgeOptions } from '@kit/core/badge'
  import type { SvelteHTMLElements } from 'svelte/elements'
  let { variant, children, ...rest }: SvelteHTMLElements['span'] & BadgeOptions = $props()
</script>

<span {...rest} class={[badgeVariants({ variant }), rest.class]}>{@render children?.()}</span>
