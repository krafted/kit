import { trailTests } from '../../../core/lib/trail-contract'
import { TurnTrail } from './turn-trail'
import { render } from 'solid-js/web'
trailTests((host, values, select) =>
  render(
    () => (
      <TurnTrail.Root viewportId="history" onTurnSelect={select}>
        {values.map((value) => (
          <TurnTrail.Segment label={value} value={value}>
            Preview {value}
          </TurnTrail.Segment>
        ))}
      </TurnTrail.Root>
    ),
    host,
  ),
)
