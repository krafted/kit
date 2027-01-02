<script lang="ts">
  import { fieldClass, type FieldOptions } from '@kit/core/field'
  import type { SvelteHTMLElements } from 'svelte/elements'
  let { size, children, ...rest }: SvelteHTMLElements['div'] & FieldOptions = $props()
</script>

<div {...rest} class={[fieldClass({ size }), rest.class]}>{@render children?.()}</div>
