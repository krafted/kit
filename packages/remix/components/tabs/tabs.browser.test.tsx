import { tabsTests } from '../../../core/lib/tabs-contract'
import { Tabs } from './tabs'
import { createRoot, on } from 'remix/component'
tabsTests((host, onValueChange, onClick) => {
  const root = createRoot(host)
  root.render(
    <Tabs.Root variant="underline" onValueChange={onValueChange}>
      <Tabs.List aria-label="Workspace">
        <Tabs.Trigger value="files">Files</Tabs.Trigger>
        <Tabs.Trigger value="archive" disabled>
          Archive
        </Tabs.Trigger>
        <Tabs.Item>
          <Tabs.Trigger value="notes">Notes and an extremely long title</Tabs.Trigger>
          <Tabs.Badge>17</Tabs.Badge>
          <Tabs.Close mix={on('click', onClick)} />
          <Tabs.Preview>Preview</Tabs.Preview>
        </Tabs.Item>
      </Tabs.List>
      <Tabs.Content value="files">Files</Tabs.Content>
      <Tabs.Content value="notes">Notes</Tabs.Content>
    </Tabs.Root>,
  )
  return () => root.dispose()
})
