<script lang="ts">
  import { thumbnail, type AttachmentProps } from '@kit/core/queue'
  let p: AttachmentProps = $props()
</script>

<img {...thumbnail(p)} alt={p.name} />
