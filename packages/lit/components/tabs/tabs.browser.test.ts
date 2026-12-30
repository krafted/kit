import { tabsTests } from '../../../core/lib/tabs-contract'
import { Tabs } from './tabs'
import { render, nothing } from 'lit'
tabsTests((host, onValueChange, onClick) => {
  render(
    Tabs.Root(
      { variant: 'underline', onValueChange },
      Tabs.List(
        { label: 'Workspace' },
        Tabs.Trigger({ value: 'files' }, 'Files'),
        Tabs.Trigger({ value: 'archive', disabled: true }, 'Archive'),
        Tabs.Item(
          Tabs.Trigger({ value: 'notes' }, 'Notes and an extremely long title'),
          Tabs.Badge(17),
          Tabs.Close({ onClick }),
          Tabs.Preview('Preview'),
        ),
      ),
      Tabs.Content({ value: 'files' }, 'Files'),
      Tabs.Content({ value: 'notes' }, 'Notes'),
    ),
    host,
  )
  return () => {
    render(nothing, host)
  }
})
