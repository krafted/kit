import { classes } from './menu.gen'
import './menu.gen.css'
export { classes }

export function connectMenu(root: HTMLElement) {
  const trigger = root.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!
  const panel = root.querySelector<HTMLElement>('[role="menu"]')!
  const events = new AbortController()
  const { signal } = events
  label(trigger, panel)
  trigger.popoverTargetElement = panel
  const expanded = (open: boolean) => trigger.setAttribute('aria-expanded', String(open))
  expanded(false)
  function open(index: number) {
    panel.showPopover()
    if (!panel.matches(':popover-open')) return
    position(trigger, panel)
    const target = items(panel).at(index) ?? panel
    target.focus({ preventScroll: true })
  }
  function close() {
    panel.hidePopover()
    trigger.focus({ preventScroll: true })
  }

  trigger.addEventListener('keydown', (event) => triggerKey(event, open), { signal })
  trigger.addEventListener(
    'click',
    (event) => {
      event.preventDefault()
      if (panel.matches(':popover-open')) close()
      else open(0)
    },
    { signal },
  )
  panel.addEventListener('beforetoggle', (event) => expanded(event.newState === 'open'), { signal })
  panel.addEventListener('pointermove', highlight, { signal })
  panel.addEventListener('keydown', (event) => navigate(event, panel, close), { signal })
  panel.addEventListener(
    'click',
    (event) => {
      if ((event.target as Element).closest('[role^="menuitem"]:enabled')) close()
    },
    { signal },
  )
  const follow = () => {
    if (panel.matches(':popover-open')) position(trigger, panel)
  }
  window.addEventListener('resize', follow, { signal })
  document.addEventListener('scroll', follow, { capture: true, signal })
  return () => events.abort()
}
function highlight(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  const item = (event.target as Element).closest<HTMLElement>(
    '[role^="menuitem"]:enabled:not([aria-disabled="true"])',
  )
  item?.focus({ preventScroll: true })
}
function items(panel: HTMLElement) {
  return Array.from(
    panel.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:enabled:not([aria-disabled="true"])'),
  )
}
function triggerKey(event: KeyboardEvent, open: (index: number) => void) {
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
  event.preventDefault()
  open(event.key === 'ArrowUp' ? -1 : 0)
}
function navigate(event: KeyboardEvent, panel: HTMLElement, close: () => void) {
  if (event.key === 'Tab') return close()
  if (event.key === 'Escape') {
    event.preventDefault()
    return close()
  }
  move(event, items(panel))
}
function move(event: KeyboardEvent, list: HTMLElement[]) {
  const index = list.indexOf(event.target as HTMLElement)
  const keys: Record<string, number> = {
    Home: 0,
    End: -1,
    ArrowDown: (index + 1) % list.length,
    ArrowUp: index - 1,
  }
  if (Object.hasOwn(keys, event.key)) {
    event.preventDefault()
    list.at(keys[event.key])?.focus()
    return
  }
  search(event, list, index)
}
function search(event: KeyboardEvent, list: HTMLElement[], index: number) {
  if (!/^\S$/.test(event.key)) return
  const ordered = list.slice(index + 1).concat(list.slice(0, index + 1))
  ordered.find((el) => el.innerText.trim().toLowerCase().startsWith(event.key.toLowerCase()))?.focus()
}
function position(trigger: HTMLElement, panel: HTMLElement) {
  const box = trigger.getBoundingClientRect()
  const above = box.top - 14
  const below = innerHeight - box.bottom - 14
  const up = preferTop(panel, above, below)
  panel.style.maxHeight = Math.max(0, up ? above : below) + 'px'
  panel.style.top = (up ? box.top - panel.offsetHeight - 6 : box.bottom + 6) + 'px'
  panel.style.left = Math.max(8, Math.min(box.left, innerWidth - panel.offsetWidth - 8)) + 'px'
}
function preferTop(panel: HTMLElement, above: number, below: number) {
  const height = panel.scrollHeight + 2
  const preferred = panel.dataset.side === 'top' ? above : below
  if (preferred >= height) return panel.dataset.side === 'top'
  return above > below
}
function label(trigger: HTMLElement, panel: HTMLElement) {
  ensureId(panel)
  trigger.id ||= panel.id + '-trigger'
  trigger.setAttribute('aria-controls', panel.id)
  if (!panel.hasAttribute('aria-label')) panel.setAttribute('aria-labelledby', trigger.id)
}
function ensureId(panel: HTMLElement) {
  panel.id ||= 'kit-' + crypto.randomUUID()
}
