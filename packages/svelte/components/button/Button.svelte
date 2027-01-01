<script lang="ts">
  import type { HTMLButtonAttributes, HTMLAnchorAttributes } from 'svelte/elements'
  import { buttonVariants, variantOf, isBlocked, busyProps, type ButtonOptions } from '@kit/core/button'
  type Props = ButtonOptions &
    ((HTMLButtonAttributes & { href?: never }) | (HTMLAnchorAttributes & { href: string }))
  let {
    material,
    variant,
    shape,
    size,
    loading,
    disabled,
    children,
    class: custom,
    ...rest
  }: Props = $props()
  const options = $derived({ material, variant, shape, size, loading, disabled })
  const blocked = $derived(isBlocked(options))
  const shared = $derived({
    'data-slot': 'button',
    'data-variant': variantOf(options),
    ...busyProps(loading),
  })
</script>

{#if rest.href !== undefined}
  <a
    {...rest}
    {...shared}
    class={[buttonVariants(options), custom]}
    {...blocked
      ? { href: undefined, role: 'link', 'aria-disabled': true, tabindex: -1, onclick: undefined }
      : {}}
  >
    {@render children?.()}
  </a>
{:else}
  <button type="button" {...rest} {...shared} class={[buttonVariants(options), custom]} disabled={blocked}>
    {@render children?.()}
  </button>
{/if}
