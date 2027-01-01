import '../../theme.css'
import './accordion.gen.css'
export { classes } from './accordion.gen'
export type AccordionOptions = { mode?: 'single' | 'multiple' }
export type ItemOptions = { label: string; defaultOpen?: boolean; disabled?: boolean }
let serial = 0
function items(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLDetailsElement>('details[data-accordion-item]')].filter(
    (el) => el.closest('[data-accordion]') === root,
  )
}
function initialize(item: HTMLDetailsElement, seen: WeakSet<HTMLDetailsElement>) {
  if (seen.has(item)) return
  seen.add(item)
  if (item.dataset.defaultOpen === 'true') item.open = true
}
function navigate(root: HTMLElement, e: KeyboardEvent) {
  const controls = items(root)
    .map((item) => item.querySelector('summary')!)
    .filter((button) => button.tabIndex >= 0)
  const index = controls.indexOf(e.target as HTMLElement)
  if (index < 0) return
  const n = controls.length
  const next: Record<string, number> = {
    ArrowDown: (index + 1) % n,
    ArrowUp: (index + n - 1) % n,
    Home: 0,
    End: n - 1,
  }
  const button = controls[next[e.key]]
  if (!button) return
  e.preventDefault()
  button.focus()
}
export function connectAccordion(root: HTMLElement) {
  const events = new AbortController()
  const { signal } = events
  const group = 'kit-accordion-' + ++serial
  const seen = new WeakSet<HTMLDetailsElement>()
  const sync = () => {
    for (const item of items(root)) {
      if (root.dataset.accordion === 'multiple') item.removeAttribute('name')
      else item.setAttribute('name', group)
      initialize(item, seen)
    }
  }
  const observer = new MutationObserver(sync)
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-accordion'],
  })
  sync()
  root.addEventListener(
    'keydown',
    (e) => {
      if (!e.defaultPrevented) navigate(root, e)
    },
    { signal },
  )
  root.addEventListener(
    'click',
    (e) => {
      if ((e.target as Element).closest('summary[aria-disabled=true]')) e.preventDefault()
    },
    { signal },
  )
  return () => {
    observer.disconnect()
    events.abort()
  }
}
