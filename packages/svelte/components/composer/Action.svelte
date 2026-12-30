<script lang="ts">
  import { actionAttributes } from '@kit/core/keyboard'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { getTurn } from './turn'
  const turn = getTurn()
  const attrs = $derived(actionAttributes(!!turn()))
  let { children, onclick, ...rest }: HTMLButtonAttributes = $props()
</script>

<button
  {...rest}
  aria-label={rest['aria-label'] ?? attrs['aria-label']}
  type={attrs.type}
  class={['ak-action', rest.class]}
  onclick={(event) => {
    onclick?.(event)
    if (!event.defaultPrevented) turn()?.()
  }}
>
  {#if children}{@render children()}{:else}
    <svg aria-hidden="true" viewBox="0 0 16 16">
      {#if turn()}<rect x="2.5" y="2.5" width="11" height="11" rx="1.4" fill="currentColor" />
      {:else}<path
          d="M8 14V2m-5 5 5-5 5 5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />{/if}
    </svg>
  {/if}
</button>
