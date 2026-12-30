import { segmentTests } from '../../../core/lib/segmented-control-contract'
import { SegmentedControl as Control } from './segmented-control'
import { render, nothing } from 'lit'
segmentTests((host, change) => {
  render(
    Control.Root(
      { label: 'View', defaultValue: 'a', onValueChange: change },
      Control.Item({ value: 'a' }, 'List'),
      Control.Item({ value: 'b', disabled: true }, 'Table'),
      Control.Item({ value: 'c' }, 'Board'),
    ),
    host,
  )
  return () => {
    render(nothing, host)
  }
})
