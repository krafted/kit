import { commandTests } from '../../../core/lib/command-contract'
import { Command } from './command'
import { createRoot } from 'react-dom/client'
commandTests((host, options) => {
  const root = createRoot(host)
  root.render(<Command {...options} />)
  return () => root.unmount()
})
