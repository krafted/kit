import { tabsTests } from '../../../core/lib/tabs-contract'
import { Tabs } from './tabs'
import { h, createApp } from 'vue'
tabsTests((host, onValueChange, onClick) => {
  const app = createApp(() =>
    h(Tabs.Root, { variant: 'underline', onValueChange }, () => [
      h(Tabs.List, { 'aria-label': 'Workspace' }, () => [
        h(Tabs.Trigger, { value: 'files' }, () => 'Files'),
        h(Tabs.Trigger, { value: 'archive', disabled: true }, () => 'Archive'),
        h(Tabs.Item, {}, () => [
          h(Tabs.Trigger, { value: 'notes' }, () => 'Notes and an extremely long title'),
          h(Tabs.Badge, {}, () => '17'),
          h(Tabs.Close, { onClick }),
          h(Tabs.Preview, {}, () => 'Preview'),
        ]),
      ]),
      h(Tabs.Content, { value: 'files' }, () => 'Files'),
      h(Tabs.Content, { value: 'notes' }, () => 'Notes'),
    ]),
  )
  app.mount(host)
  return () => app.unmount()
})
