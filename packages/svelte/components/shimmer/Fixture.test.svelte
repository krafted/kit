<script lang="ts">
  import { Shimmer } from './shimmer'
  import { Truncate } from '../truncate/truncate'
  let { text, truncate }: { text: string; truncate: boolean } = $props()
</script>

<Shimmer>
  {#if truncate}<Truncate>{text}</Truncate>{:else}{text}{/if}
</Shimmer>
