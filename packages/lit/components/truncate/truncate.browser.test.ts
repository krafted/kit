import { truncateTests } from '../../../core/lib/truncate-contract'
import { Truncate } from './truncate'
import { render, nothing } from 'lit'
truncateTests((host, text) => {
  render(Truncate({}, text), host)
  return () => {
    render(nothing, host)
  }
})
