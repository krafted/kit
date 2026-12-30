import { trailTests } from '../../../core/lib/trail-contract'
import { TurnTrail } from './turn-trail'
import { createApp, h } from 'vue'
trailTests((host, values, select) => {
  const app = createApp(() =>
    h(TurnTrail.Root, { viewportId: 'history', onTurnSelect: select }, () =>
      values.map((value) => h(TurnTrail.Segment, { value, label: value }, () => 'Preview ' + value)),
    ),
  )
  app.mount(host)
  return () => app.unmount()
})
