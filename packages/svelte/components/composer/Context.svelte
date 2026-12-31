<script lang="ts">
  import { contextRing, contextLabel, type ContextUsage } from '@kit/core/layout'
  let { usage }: { usage: ContextUsage } = $props()
</script>

<button
  type="button"
  class="ak-context"
  aria-label={contextLabel(usage)}
  aria-expanded="false"
  data-context-usage={JSON.stringify(usage)}
>
  <i style:background={contextRing(usage)}></i></button
>
