<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, connectAccordion, type AccordionOptions, type ItemOptions } from '@kit/core/accordion'

  let { mode, children, ...rest }: SvelteHTMLElements['div'] & AccordionOptions = $props()
</script>

<div
  {...rest}
  data-accordion={mode ?? 'single'}
  class={[classes.root, rest.class]}
  {@attach connectAccordion}
>
  {@render children?.()}
</div>
