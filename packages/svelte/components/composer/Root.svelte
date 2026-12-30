<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { setTurn } from './turn'
  import '@kit/core/composer.css'
  let {
    children,
    onStop,
    variant,
    glow,
    ...rest
  }: SvelteHTMLElements['form'] & {
    onStop?: () => void
    variant?: 'default' | 'compact'
    glow?: boolean
  } = $props()
  setTurn(() => onStop)
</script>

<form
  {...rest}
  aria-label={rest['aria-label'] ?? 'Composer'}
  class={['ak-composer', rest.class]}
  data-variant={variant}
  data-working={!!onStop}
  data-glow={glow}
>
  {@render children?.()}
</form>
