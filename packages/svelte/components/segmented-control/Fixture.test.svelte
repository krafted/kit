<script lang="ts">
  import { SegmentedControl as Control } from './segmented-control'
  let { change }: { change: (v: string) => void } = $props()
</script>

<Control.Root defaultValue="a" aria-label="View" onValueChange={change}>
  <Control.Item value="a">List</Control.Item>
  <Control.Item value="b" disabled>Table</Control.Item>
  <Control.Item value="c">Board</Control.Item>
</Control.Root>
