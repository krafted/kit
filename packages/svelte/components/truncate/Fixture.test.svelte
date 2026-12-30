<script lang="ts">
  import { Truncate } from './truncate'

  let { text }: { text: string } = $props()
</script>

<Truncate>{text}</Truncate>
