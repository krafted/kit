<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { setTurn } from './turn'
  import '@kit/core/composer.css'
  let {
    children,
    onStop,
    suggestion,
    typeToFocus,
    size,
    glow,
    ...rest
  }: SvelteHTMLElements['form'] & {
    onStop?: () => void
    suggestion?: string
    typeToFocus?: boolean
    size?: 'default' | 'compact'
    glow?: boolean
  } = $props()
  setTurn(() => onStop)
</script>

<form
  {...rest}
  aria-label={rest['aria-label'] ?? 'Composer'}
  class={['ak-composer', rest.class]}
  data-suggestion={suggestion}
  data-type-to-focus={String(!!typeToFocus)}
  data-size={size}
  data-working={!!onStop}
  data-glow={glow}
>
  {@render children?.()}
</form>
