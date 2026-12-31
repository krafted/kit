import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { describe, type Tree, type Description } from './tree'
import { bindEvents, syncFields } from './events'
import './example.css'

const modules = import.meta.glob('../../../../generated/previews/*.js', {
  query: '?url&no-inline',
  import: 'default',
  eager: true,
})
type View = { update(tree: Tree): void; destroy(): void }
type Adapter = { mount(host: HTMLElement): View }
export const ExampleFramework = createContext('react')

export function Example({ children }: { children: ReactNode }) {
  const framework = useContext(ExampleFramework)
  if (framework === 'react') return children
  return (
    <Native key={framework} framework={framework}>
      {children}
    </Native>
  )
}

function Native({ framework, children }: { framework: string; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  const [adapter, setAdapter] = useState<Adapter>()
  const [error, fail] = useState(false)
  const view = useRef<View | undefined>(undefined)
  const current = useRef<Description | undefined>(undefined)
  const [slots, setSlots] = useState<Element[]>([])
  useLayoutEffect(() => {
    const url = modules['../../../../generated/previews/' + framework + '.js'] as string
    import(/* @vite-ignore */ url).then(setAdapter, () => fail(true))
  }, [framework])
  useLayoutEffect(() => {
    if (!adapter) return
    const el = host.current!
    view.current = adapter.mount(el)
    const stop = watch(el, () => current.current!, setSlots)
    return () => {
      stop()
      view.current?.destroy()
      view.current = undefined
    }
  }, [adapter])
  useLayoutEffect(() => {
    if (!view.current) return
    current.current = describe(children)
    view.current.update(current.current.tree)
    syncFields(host.current!, current.current)
    setSlots(contents(host.current!))
  }, [children, adapter])
  if (error) return <span role="alert">Unable to load the {framework} example.</span>
  return (
    <>
      <span ref={host} data-example-framework={framework} aria-busy={!adapter} />
      {slots.map((el) =>
        createPortal(current.current?.slots.get(el.getAttribute('data-example-content')!), el),
      )}
    </>
  )
}
function contents(host: HTMLElement) {
  return Array.from(host.querySelectorAll('[data-example-content]')).filter(
    (el) => el.closest('[data-example-framework]') === host,
  )
}
function watch(host: HTMLElement, get: () => Description, set: (els: Element[]) => void) {
  const release = bindEvents(host, get)
  let last: Element[] = []
  const observer = new MutationObserver(() => {
    syncFields(host, get())
    const next = contents(host)
    if (next.length === last.length && next.every((el, i) => el === last[i])) return
    last = next
    set(next)
  })
  observer.observe(host, { childList: true, subtree: true })
  return () => {
    observer.disconnect()
    release()
  }
}
