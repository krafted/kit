import { toggleTests } from '../../../core/lib/toggle-contract'
import { Toggle } from './toggle'
import { createRoot } from 'react-dom/client'
toggleTests((host) => {
  const root = createRoot(host)
  root.render(<Toggle aria-label="Alerts" name="alerts" />)
  return () => root.unmount()
})
