<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { classes } from '@kit/core/queue'
  let { children, label, ...p }: HTMLAttributes<HTMLDivElement> & { label: string } = $props()
</script>

<div role="listitem" {...p} data-queue-item="" class={[classes.item, p.class]}>
  <button
    type="button"
    data-queue-handle=""
    aria-label={label}
    aria-pressed="false"
    aria-keyshortcuts="ArrowUp ArrowDown"
  ></button>
  {@render children?.()}
</div>
