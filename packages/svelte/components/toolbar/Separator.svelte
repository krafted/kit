<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes } from '@kit/core/toolbar'
  let rest: SvelteHTMLElements['span'] = $props()
</script>

<span {...rest} aria-hidden="true" class={[classes.separator, rest.class]}></span>
