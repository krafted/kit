import { Shimmer } from './shimmer'
import { shimmerTests } from '../../../core/lib/shimmer-contract'
import { Truncate } from '../truncate/truncate'
import { render } from 'solid-js/web'
shimmerTests((host, text, truncate) =>
  render(() => <Shimmer>{truncate ? <Truncate>{text}</Truncate> : text}</Shimmer>, host),
)
