import { segmentTests } from '../../../core/lib/segmented-control-contract'
import { SegmentedControl as Control } from './segmented-control'
import { createApp, h } from 'vue'
segmentTests((host, change) => {
  const app = createApp(() =>
    h(Control.Root, { 'aria-label': 'View', defaultValue: 'a', onValueChange: change }, () => [
      h(Control.Item, { value: 'a' }, () => 'List'),
      h(Control.Item, { value: 'b', disabled: true }, () => 'Table'),
      h(Control.Item, { value: 'c' }, () => 'Board'),
    ]),
  )
  app.mount(host)
  return () => app.unmount()
})
