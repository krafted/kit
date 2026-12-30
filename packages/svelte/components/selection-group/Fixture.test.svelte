<script lang="ts">
  import { SelectionGroup } from './selection-group'

  let { action }: { action: (text: string) => void } = $props()
</script>

<SelectionGroup.Root>
  <p>Selected words</p>
  <SelectionGroup.Toolbar>
    <SelectionGroup.Action onClick={action}>Add</SelectionGroup.Action>
    <SelectionGroup.Action onClick={action} disabled>Disabled</SelectionGroup.Action>
    <SelectionGroup.Action onClick={action}>Share</SelectionGroup.Action>
  </SelectionGroup.Toolbar>
</SelectionGroup.Root>
