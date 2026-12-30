import { CatchBoundary, ClientOnly } from '@tanstack/react-router'
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'

const Highlight = lazy(() => import('./Highlight'))

type Props = { name: string; contents: string; numbered?: boolean }

export function ReadableCode(props: Props) {
  const host = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    const element = host.current!
    // The lazy module can resolve before Pierre has painted any lines.
    const observer = new ResizeObserver(([entry]) => {
      const code = renderedCode(element)
      setReady(entry.contentRect.height >= 20 && !!code?.textContent.trim())
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      {!ready && (
        <pre className="plain-code">
          <code>{props.contents}</code>
        </pre>
      )}
      <div ref={host} className="syntax" aria-hidden={!ready}>
        <ClientOnly>
          <CatchBoundary getResetKey={() => props.contents} errorComponent={Unavailable}>
            <Suspense fallback={null}>
              <Highlight {...props} />
            </Suspense>
          </CatchBoundary>
        </ClientOnly>
      </div>
    </>
  )
}

function Unavailable() {
  return null
}

function renderedCode(element: HTMLElement) {
  return element.querySelector('diffs-container')?.shadowRoot?.querySelector('code')
}
