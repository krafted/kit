<script lang="ts">
  import { classes, keycaps, shortcutLabel, type KbdOptions } from '@kit/core/kbd'
  import type { SvelteHTMLElements } from 'svelte/elements'
  let { keys, icons, label, ...rest }: KbdOptions & SvelteHTMLElements['span'] = $props()
</script>

<span
  data-kbd=""
  role="group"
  aria-label={shortcutLabel({ keys, label })}
  {...rest}
  class={[classes.group, rest.class]}
>
  {#each keycaps({ keys, icons }) as cap}
    <kbd class={classes.key}
      >{#if cap.mask}<i role="img" aria-label={cap.label} style:--glyph={cap.mask}
        ></i>{:else}{cap.text}{/if}</kbd
    >
  {/each}
</span>
