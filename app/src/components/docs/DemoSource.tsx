import { exampleFilename } from '../../lib/snippets'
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
      <Disclosure value={source(name, fw.id, settings)} filename={exampleFilename(name, fw)}>
        {children}
      </Disclosure>
    </SettingsContext>
  )
}
function Disclosure({ value, filename, children }: { value: string; filename: string; children: ReactNode }) {
  const [open, toggle] = useState(false)
  const id = useId()
  function change() {
    if (open) resetPeek(document.getElementById(id)!)
    toggle(!open)
  }
  return (
    <>
      <div className="example-frame">
        {children}
        <div className="demo-source" data-open={open}>
          <div className="demo-reveal" id={id} inert={!open}>
            <div>
              <Code filename={filename} value={value} numbered live />
            </div>
          </div>
        </div>
      </div>
      <div className="demo-action" data-open={open}>
        <button type="button" aria-controls={id} aria-expanded={open} onClick={change}>
          {open ? 'Hide code' : 'View code'}
        </button>
      </div>
    </>
  )
}

function resetPeek(reveal: HTMLElement) {
  resetScroll(reveal.querySelector('diffs-container'))
  if (reveal.getBoundingClientRect().top < 86)
    reveal.scrollIntoView({
      block: 'start',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
}

function resetScroll(viewport: Element | null) {
  if (!viewport) return
  viewport.scrollTo(0, 0)
  resetInline(viewport.shadowRoot)
}
function resetInline(root: ShadowRoot | null) {
  root?.querySelector('code')?.scrollTo(0, 0)
}
