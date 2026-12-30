import { tooltipTests } from '../../../core/lib/tooltip-contract'
import { Tooltip } from './tooltip'
import { createRoot } from 'react-dom/client'
tooltipTests((host) => {
  const root = createRoot(host)
  root.render(
    <Tooltip.Root>
      <button type="button" aria-describedby="note">
        Save
      </button>
      <Tooltip.Content>
        Save <strong>changes</strong>
      </Tooltip.Content>
    </Tooltip.Root>,
  )
  return () => root.unmount()
})
