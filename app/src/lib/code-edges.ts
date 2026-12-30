import type { PostRenderPhase } from '@pierre/diffs'

const cleanups = new WeakMap<HTMLElement, () => void>()

export function codeEdges(host: HTMLElement, _file: unknown, phase: PostRenderPhase) {
  release(host)
  if (phase === 'unmount') return
  const code = host.shadowRoot!.querySelector<HTMLElement>('code[data-code]')
  if (code) cleanups.set(host, observeCode(code))
}

function release(host: HTMLElement) {
  cleanups.get(host)?.()
  cleanups.delete(host)
}

function observeCode(code: HTMLElement) {
  const gutter = code.querySelector<HTMLElement>('[data-gutter]')
  const content = code.querySelector<HTMLElement>('[data-content]')
  function update() {
    const remaining = code.scrollWidth - code.clientWidth
    const offset = Math.max(0, code.scrollLeft)
    code.style.maskImage = remaining > 0 ? mask(gutter, offset, remaining - offset) : ''
  }
  const observer = new ResizeObserver(update)
  observer.observe(code)
  if (gutter) observer.observe(gutter)
  if (content) observer.observe(content)
  code.addEventListener('scroll', update, { passive: true })
  update()
  return () => {
    observer.disconnect()
    code.removeEventListener('scroll', update)
    code.style.maskImage = ''
  }
}

// Keep Pierre's sticky line numbers opaque. Fade from the first visible code pixel.
function mask(column: HTMLElement | null, before: number, after: number) {
  const gutter = column?.offsetWidth ?? 0
  const left = Math.min(24, before)
  const right = Math.min(24, Math.max(0, after))
  return `linear-gradient(to right, black ${gutter}px, transparent ${gutter}px, black ${gutter + left}px, black calc(100% - ${right}px), transparent)`
}
