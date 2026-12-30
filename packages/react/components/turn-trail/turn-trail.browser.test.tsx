import { trailTests } from '../../../core/lib/trail-contract'
import { TurnTrail } from './turn-trail'
import { createRoot } from 'react-dom/client'
trailTests((host, values, select) => {
  const root = createRoot(host)
  root.render(
    <TurnTrail.Root viewportId="history" onTurnSelect={select}>
      {values.map((value) => (
        <TurnTrail.Segment key={value} label={value} value={value}>
          Preview {value}
        </TurnTrail.Segment>
      ))}
    </TurnTrail.Root>,
  )
  return () => root.unmount()
})
