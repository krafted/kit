import { segmentTests } from '../../../core/lib/segmented-control-contract'
import { SegmentedControl as Control } from './segmented-control'
import { createRoot } from 'react-dom/client'
segmentTests((host, change) => {
  const root = createRoot(host)
  root.render(
    <Control.Root defaultValue="a" aria-label="View" onValueChange={change}>
      <Control.Item value="a">List</Control.Item>
      <Control.Item value="b" disabled>
        Table
      </Control.Item>
      <Control.Item value="c">Board</Control.Item>
    </Control.Root>,
  )
  return () => root.unmount()
})
