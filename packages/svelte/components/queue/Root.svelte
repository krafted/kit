<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { classes, connectQueue, type QueueOptions } from '@kit/core/queue'
  let { children, onReorder, ...p }: HTMLAttributes<HTMLDivElement> & QueueOptions = $props()
  function attach(root: HTMLElement) {
    return connectQueue(root, (from, to) => onReorder(from, to))
  }
</script>

<div
  role="list"
  aria-label="Queued messages"
  {...p}
  data-queue=""
  class={[classes.root, p.class]}
  {@attach attach}
>
  {@render children?.()}
  <span data-queue-status="" role="status"></span>
</div>
