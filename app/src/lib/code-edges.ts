import type { PostRenderPhase } from '@pierre/diffs'

const cleanups = new WeakMap<HTMLElement, () => void>()

export function codeEdges(host: HTMLElement, _file: unknown, phase: PostRenderPhase) {
  release(host)
  if (phase === 'unmount') return
  const code = host.shadowRoot!.querySelector<HTMLElement>('code[data-code]')
  if (code) cleanups.set(host, observeCode(host, code))
}

function release(host: HTMLElement) {
  cleanups.get(host)?.()
  cleanups.delete(host)
}

// Only the stationary edge decorations change. Never clip the scrolling text to
// coordinates sampled on the main thread, which can lag behind momentum scrolling.
function observeCode(host: HTMLElement, code: HTMLElement) {
  const frame = host.parentElement!
  const gutter = code.querySelector<HTMLElement>('[data-gutter]')
  const horizontal = () => fades(frame, 'left', 'right', code.scrollLeft, code.scrollWidth - code.clientWidth)
  const vertical = () => fades(frame, 'top', 'bottom', host.scrollTop, host.scrollHeight - host.clientHeight)
  function resize() {
    frame.style.setProperty('--code-gutter', (gutter?.offsetWidth ?? 0) + 'px')
    frame.style.setProperty('--code-width', host.clientWidth + 'px')
    frame.style.setProperty('--code-rail', code.offsetHeight - code.clientHeight + 'px')
    horizontal()
    vertical()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  observer.observe(code)
  if (gutter) observer.observe(gutter)
  const content = code.querySelector('[data-content]')
  if (content) observer.observe(content)
  host.addEventListener('scroll', vertical, { passive: true })
  code.addEventListener('scroll', horizontal, { passive: true })
  resize()
  return () => {
    observer.disconnect()
    host.removeEventListener('scroll', vertical)
    code.removeEventListener('scroll', horizontal)
    for (const key of ['left', 'right', 'top', 'bottom', 'gutter', 'width', 'rail'])
      frame.style.removeProperty('--code-' + key)
  }
}

function fades(frame: HTMLElement, start: string, end: string, position: number, range: number) {
  const offset = Math.max(0, Math.min(position, range))
  frame.style.setProperty('--code-' + start, Math.min(24, offset) + 'px')
  frame.style.setProperty('--code-' + end, Math.max(0, Math.min(24, range - offset)) + 'px')
}
