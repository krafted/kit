import { tooltipTests } from '../../../core/lib/tooltip-contract'
import { Tooltip } from './tooltip'
import { render } from 'solid-js/web'
tooltipTests((host) =>
  render(
    () => (
      <Tooltip.Root>
        <button type="button" aria-describedby="note">
          Save
        </button>
        <Tooltip.Content>
          Save <strong>changes</strong>
        </Tooltip.Content>
      </Tooltip.Root>
    ),
    host,
  ),
)
