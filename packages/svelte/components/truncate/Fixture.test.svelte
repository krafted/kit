<script lang="ts">
  import { Truncate } from './truncate'

  import type { TruncateOptions } from '@kit/core/truncate'
  let { text, ...options }: { text: string } & TruncateOptions = $props()
</script>

<Truncate {...options}>{text}</Truncate>
