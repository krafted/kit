import { trailTests } from '../../../core/lib/trail-contract'
import { TurnTrail } from './turn-trail'
import { render, nothing } from 'lit'
trailTests((host, values, select) => {
  render(
    TurnTrail.Root(
      { viewportId: 'history', onTurnSelect: select },
      ...values.map((value) => TurnTrail.Segment({ value, label: value }, 'Preview ' + value)),
    ),
    host,
  )
  return () => {
    render(nothing, host)
  }
})
