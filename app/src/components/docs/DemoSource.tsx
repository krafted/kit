import { createContext, useContext, useState, useLayoutEffect, useId, type ReactNode } from 'react'
import { Code } from './Code'
import { source, type Demo } from '../../lib/examples/source'
import type { Settings } from '../../lib/examples/native'
import { useFramework } from '../../lib/preferences'

const SettingsContext = createContext<((update: (s: Settings) => Settings) => void) | null>(null)
export function useSetting(key: string, value: string) {
  const publish = useContext(SettingsContext)
  useLayoutEffect(() => {
    publish?.((s) => (s[key] === value ? s : { ...s, [key]: value }))
  }, [key, value, publish])
}

export function DemoSource({ name, children }: { name: Demo; children: ReactNode }) {
  const [settings, set] = useState<Settings>({})
  const [fw] = useFramework()
  return (
    <SettingsContext value={set}>
      {children}
      <Disclosure value={source(name, fw.id, settings)} filename={fw.filename} />
    </SettingsContext>
  )
}
function Disclosure({ value, filename }: { value: string; filename: string }) {
  const [open, toggle] = useState(false)
  const id = useId()
  return (
    <div className="demo-source" data-open={open}>
      <div className="demo-reveal" id={id} inert={!open}>
        <div>
          <Code filename={filename} value={value} numbered live />
        </div>
      </div>
      <button type="button" aria-controls={id} aria-expanded={open} onClick={() => toggle(!open)}>
        {open ? 'Hide code' : 'View code'}
      </button>
    </div>
  )
}
