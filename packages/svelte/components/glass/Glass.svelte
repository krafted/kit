<script lang="ts">
  import { glassClass, connectGlass } from '@kit/core/glass'
  import type { SvelteHTMLElements } from 'svelte/elements'
  let { children, ...props }: SvelteHTMLElements['div'] = $props()
</script>

<div {...props} class={[glassClass, props.class]} {@attach connectGlass}>{@render children?.()}</div>
