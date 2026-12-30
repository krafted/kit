import { Shimmer } from './shimmer'
import { shimmerTests } from '../../../core/lib/shimmer-contract'
import { Truncate } from '../truncate/truncate'
import { render, nothing } from 'lit'
shimmerTests((host, text, truncate) => {
  render(Shimmer({}, truncate ? Truncate({}, text) : text), host)
  return () => {
    render(nothing, host)
  }
})
