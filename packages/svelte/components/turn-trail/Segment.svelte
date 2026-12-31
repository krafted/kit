<script lang="ts">
  import type { SvelteHTMLElements } from 'svelte/elements'
  import { classes, type SegmentOptions } from '@kit/core/turn-trail'
  let { children, value, label, size, ...rest }: SvelteHTMLElements['button'] & SegmentOptions = $props()
</script>

<button
  {...rest}
  type="button"
  aria-label={rest['aria-label'] ?? label}
  class={[classes.segment, rest.class]}
  data-value={value}
  data-size={size}
>
  <span popover="manual" class={classes.preview} dir="auto">
    <span data-preview-label
      >{#if children}{@render children()}{:else}{label}{/if}</span
    >
  </span>
</button>
