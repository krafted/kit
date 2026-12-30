import { scrollEdges } from '@kit/core/scroll-edges'

function highlight(list: HTMLElement, link: HTMLElement) {
  list.style.setProperty('--link-y', link.offsetTop + 'px')
  list.style.setProperty('--link-scale', String(link.offsetWidth / 64))
  list.toggleAttribute('data-highlight', true)
}
function revealLink(list: HTMLElement, link: HTMLElement) {
  if (link.offsetTop + link.offsetHeight + 32 > list.clientHeight)
    list.scrollTop = link.offsetTop - list.clientHeight / 2
}
export function connectSidebar(node: HTMLElement | null) {
  if (!node) return
  const list = node
  const controller = new AbortController()
  const { signal } = controller
  const fade = scrollEdges(list, signal)
  function current() {
    const link = list.querySelector<HTMLElement>('a[aria-current]')
    if (link) highlight(list, link)
  }
  function point(event: Event) {
    const link = (event.target as Element).closest('a')
    if (link) highlight(list, link)
  }
  function reset() {
    const link = list.querySelector<HTMLElement>('a:focus-visible')
    if (link) highlight(list, link)
    else current()
  }
  const resize = new ResizeObserver(() => {
    current()
    fade()
  })
  resize.observe(list)
  const selection = new MutationObserver(current)
  selection.observe(list, { subtree: true, attributeFilter: ['aria-current'] })
  const active = list.querySelector<HTMLElement>('a[aria-current]')
  if (active) revealLink(list, active)
  list.addEventListener('pointerover', point, { signal })
  list.addEventListener('focusin', point, { signal })
  list.addEventListener('pointerleave', reset, { signal })
  list.addEventListener('focusout', current, { signal })
  current()
  fade()
  return () => {
    selection.disconnect()
    resize.disconnect()
    controller.abort()
  }
}
