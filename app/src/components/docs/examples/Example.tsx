import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal, flushSync } from 'react-dom'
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
type Runtime = { framework: string; adapter: Adapter }
const RuntimeContext = createContext<Runtime | null>(null)
const loaded = new Map<string, Runtime>()

// Keep the prerendered view until the whole tree, including portal children, can switch together.
export function ExampleFramework({ value, children }: { value: string; children: ReactNode }) {
  const [runtime, setRuntime] = useState<Runtime | null>(null)
  const [error, fail] = useState('')
  useLayoutEffect(() => {
    if (value === 'react' || loaded.has(value)) return
    let live = true
    const url = modules['../../../../generated/previews/' + value + '.js'] as string
    import(/* @vite-ignore */ url).then(
      (adapter) => {
        const next = { framework: value, adapter }
        loaded.set(value, next)
        if (live) setRuntime(next)
      },
      () => {
        if (live) fail(value)
      },
    )
    return () => {
      live = false
    }
  }, [value])
  const selected = current(value, runtime)
  return (
    <RuntimeContext value={selected}>
      {error === value && <span role="alert">Unable to load the {value} example.</span>}
      {children}
    </RuntimeContext>
  )
}

export function Example({ children }: { children: ReactNode }) {
  const runtime = useContext(RuntimeContext)
  if (!runtime) return children
  return (
    <Native key={runtime.framework} {...runtime}>
      {children}
    </Native>
  )
}

function Native({ framework, adapter, children }: Runtime & { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<View | undefined>(undefined)
  const current = useRef<Description | undefined>(undefined)
  const [slots, setSlots] = useState<Element[]>([])
  useLayoutEffect(() => {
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
  return (
    <>
      <span ref={host} data-example-framework={framework} />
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
    flushSync(() => set(next))
  })
  observer.observe(host, { childList: true, subtree: true })
  return () => {
    observer.disconnect()
    release()
  }
}

function current(value: string, runtime: Runtime | null) {
  return value === 'react' ? null : (loaded.get(value) ?? runtime)
}
