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

function observeCode(host: HTMLElement, code: HTMLElement) {
  const gutter = code.querySelector<HTMLElement>('[data-gutter]')
  const content = code.querySelector<HTMLElement>('[data-content]')
  if (!content) return () => {}
  function update() {
    const vertical = verticalMask(host, content!)
    const horizontal = horizontalMask(code, content!, gutter)
    content!.style.maskImage = [horizontal, vertical].filter(Boolean).join(', ')
    content!.style.maskComposite = 'intersect'
    if (gutter) gutter.style.maskImage = vertical
  }
  host.addEventListener('scroll', update, { passive: true })
  const observer = new ResizeObserver(update)
  observer.observe(host)
  observer.observe(code)
  if (gutter) observer.observe(gutter)
  observer.observe(content)
  code.addEventListener('scroll', update, { passive: true })
  update()
  return () => {
    observer.disconnect()
    host.removeEventListener('scroll', update)
    if (gutter) gutter.style.maskImage = ''
    content.style.maskComposite = ''
    code.removeEventListener('scroll', update)
    content.style.maskImage = ''
  }
}

function verticalMask(host: HTMLElement, content: HTMLElement) {
  const remaining = host.scrollHeight - host.clientHeight
  if (remaining <= 0) return ''
  const offset = Math.max(0, host.scrollTop)
  const start = host.getBoundingClientRect().top + host.clientTop - content.getBoundingClientRect().top
  return mask('bottom', start, start + host.clientHeight, offset, remaining - offset)
}
// Keep Pierre's sticky line numbers outside the horizontal fade.
function horizontalMask(code: HTMLElement, content: HTMLElement, gutter: HTMLElement | null) {
  const remaining = code.scrollWidth - code.clientWidth
  if (remaining <= 0) return ''
  const offset = Math.max(0, code.scrollLeft)
  const width = gutter ? gutter.offsetWidth : 0
  const start = code.getBoundingClientRect().left + width - content.getBoundingClientRect().left
  return mask('right', start, start + code.clientWidth - width, offset, remaining - offset)
}
function mask(direction: string, start: number, end: number, before: number, after: number) {
  const left = Math.min(24, before)
  const right = Math.min(24, Math.max(0, after))
  return `linear-gradient(to ${direction}, transparent ${start}px, black ${start + left}px, black ${end - right}px, transparent ${end}px)`
}
