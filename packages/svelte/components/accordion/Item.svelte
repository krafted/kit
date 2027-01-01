<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import type { ItemOptions } from '@kit/core/accordion'
  let { label, disabled, defaultOpen, children, ...rest }: SvelteHTMLElements['details'] & ItemOptions =
    $props()
</script>

<details {...rest} data-accordion-item="" data-default-open={String(defaultOpen ?? false)}>
  <summary aria-disabled={disabled} tabindex={disabled ? -1 : 0}
    ><span data-accordion-label="">{label}</span></summary
  >
  <div data-accordion-body="">{@render children?.()}</div>
</details>
