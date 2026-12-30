<script lang="ts">
  import { ContextMenu } from './context-menu'
  let { choose }: { choose: () => void } = $props()
</script>

<ContextMenu.Root
  ><ContextMenu.Trigger>Project</ContextMenu.Trigger><ContextMenu.Content
    ><ContextMenu.Item onclick={choose}>Copy</ContextMenu.Item></ContextMenu.Content
  ></ContextMenu.Root
>
