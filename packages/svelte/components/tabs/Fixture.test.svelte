<script lang="ts">
  import { Tabs } from './tabs'

  let { change, close }: { change: (value: string) => void; close: () => void } = $props()
</script>

<Tabs.Root variant="underline" onValueChange={change}>
  <Tabs.List aria-label="Workspace">
    <Tabs.Trigger value="files">Files</Tabs.Trigger>
    <Tabs.Trigger value="archive" disabled>Archive</Tabs.Trigger>
    <Tabs.Item>
      <Tabs.Trigger value="notes">Notes and an extremely long title</Tabs.Trigger>
      <Tabs.Badge>17</Tabs.Badge><Tabs.Close onclick={close} /><Tabs.Preview>Preview</Tabs.Preview>
    </Tabs.Item>
  </Tabs.List>
  <Tabs.Content value="files">Files</Tabs.Content>
  <Tabs.Content value="notes">Notes</Tabs.Content>
</Tabs.Root>
