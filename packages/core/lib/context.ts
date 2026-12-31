import { connectGlass, glassClass } from '../components/glass/glass'
import { placePanel, releasePanel } from './anchor'

type Segment = { label: string; tokens: number; color?: string }
export type ContextUsage = {
  capacity: number
  segments: readonly Segment[]
  warningAt?: number
  totalTokens?: number
  cost?: string
}
const colors = ['#e48b75', '#aaa', '#9983f8', '#78b7fa', '#56ba97']
const format = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
function amount(value: number) {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}
function paint(s: Segment, i: number) {
  return s.color ?? colors[i % colors.length]
}
function usage(data: ContextUsage) {
  const capacity = amount(data.capacity) || 1
  const used = data.segments.reduce((sum, s) => sum + amount(s.tokens), 0)
  const percent = Math.round((used / capacity) * 100)
  const warning = used / capacity >= (data.warningAt ?? 0.9)
  return { capacity, used, percent, warning }
}
export function contextLabel(data: ContextUsage) {
  return 'Context · ' + usage(data).percent + '% full'
}
export function contextRing(data: ContextUsage) {
  const { capacity, warning } = usage(data)
  let end = 0
  const arcs = data.segments.map((s, i) => {
    const start = end
    end = Math.min(360, start + (amount(s.tokens) / capacity) * 360)
    const gap = Math.min(5, (end - start) * 0.15)
    const color = warning ? 'var(--destructive, #f54d52)' : paint(s, i)
    return `${color} ${start}deg ${end - gap}deg, transparent ${end - gap}deg ${end}deg`
  })
  arcs.push('color-mix(in srgb,currentColor 18%,transparent) ' + end + 'deg 360deg')
  return 'conic-gradient(' + arcs.join(',') + ')'
}
function node(tag: string, text = '') {
  const el = document.createElement(tag)
  el.textContent = text
  return el
}
function row(label: string, value: string) {
  const entry = node('div')
  entry.append(node('span', label), node('span', value))
  return entry
}
function part(panel: HTMLElement, el: HTMLElement, id: string) {
  el.dataset.part = id
  const activate = () => {
    for (const item of panel.querySelectorAll<HTMLElement>('[data-part]')) {
      item.toggleAttribute('data-muted', item.dataset.part !== id)
    }
  }
  el.addEventListener('pointerenter', activate)
  el.addEventListener('focus', activate)
  el.addEventListener('pointerleave', () => reset(panel))
  el.addEventListener('blur', () => reset(panel))
}
function reset(panel: HTMLElement) {
  for (const item of panel.querySelectorAll('[data-muted]')) item.removeAttribute('data-muted')
}
function breakdown(panel: HTMLElement, data: ContextUsage) {
  const { used, capacity, warning, percent } = usage(data)
  const summary = row(percent + '% full', format.format(used) + ' / ' + format.format(capacity) + ' tokens')
  summary.toggleAttribute('data-warning', warning)
  const bar = node('div')
  bar.className = 'ak-budget'
  bar.ariaHidden = 'true'
  panel.append(node('strong', 'Context'), summary, bar)
  data.segments.forEach((s, i) => {
    const strip = node('i')
    strip.style.width = (amount(s.tokens) / Math.max(capacity, used)) * 100 + '%'
    const line = row(s.label, format.format(amount(s.tokens)))
    line.tabIndex = 0
    const chip = node('i')
    chip.style.backgroundColor = strip.style.backgroundColor = paint(s, i)
    line.prepend(chip)
    part(panel, line, String(i))
    part(panel, strip, String(i))
    bar.append(strip)
    panel.append(line)
  })
  totals(panel, data)
}
function totals(panel: HTMLElement, data: ContextUsage) {
  const footer = node('footer')
  if (data.totalTokens !== undefined) footer.append(row('Usage', format.format(data.totalTokens) + ' tokens'))
  if (data.cost) footer.append(row('Cost', data.cost))
  panel.append(footer)
}
function position(panel: HTMLElement, button: HTMLElement) {
  const top = button.getBoundingClientRect().top
  const side = top < panel.offsetHeight + 16 && top < innerHeight / 2 ? 'bottom' : 'top'
  placePanel(panel, button, { side, gap: 8, align: 1 })
}
function open(button: HTMLElement, close: () => void) {
  const panel = node('div')
  panel.className = glassClass + ' kit-glass-panel ak-context-panel'
  panel.popover = 'auto'
  panel.role = 'region'
  panel.ariaLabel = 'Context usage'
  const controller = new AbortController()
  const { signal } = controller
  const body = node('section')
  panel.append(body)
  const refresh = () => {
    body.replaceChildren()
    breakdown(body, JSON.parse(button.dataset.contextUsage!))
    position(panel, button)
  }
  button.after(panel)
  panel.showPopover()
  refresh()
  button.ariaExpanded = 'true'
  const release = connectGlass(panel)
  const observe = new MutationObserver(refresh)
  const detached = new MutationObserver(() => {
    if (!button.isConnected) close()
  })
  detached.observe(button.closest('form')!, { childList: true, subtree: true })
  observe.observe(button, { attributes: true, attributeFilter: ['data-context-usage'] })
  const place = () => position(panel, button)
  window.addEventListener('resize', place, { signal })
  window.addEventListener('scroll', place, { capture: true, signal })
  const stop = interactions(button, panel, close, signal)
  return () => {
    controller.abort()
    observe.disconnect()
    detached.disconnect()
    stop()
    release()
    releasePanel(panel)
    panel.remove()
    button.ariaExpanded = 'false'
  }
}
function interactions(button: HTMLElement, panel: HTMLElement, close: () => void, signal: AbortSignal) {
  let timer: ReturnType<typeof setTimeout>
  const cancel = () => clearTimeout(timer)
  const leave = () => {
    cancel()
    timer = setTimeout(close, 180)
  }
  for (const el of [button, panel]) {
    el.addEventListener('pointerenter', cancel, { signal })
    el.addEventListener(
      'pointerleave',
      (e) => {
        if (e.pointerType !== 'touch') leave()
      },
      { signal },
    )
    el.addEventListener('focusin', cancel, { signal })
    el.addEventListener('focusout', leave, { signal })
  }
  panel.addEventListener(
    'beforetoggle',
    (event) => {
      if (event.newState === 'closed') queueMicrotask(close)
    },
    { signal },
  )
  return cancel
}
export function contextEvents(form: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  let active: HTMLElement | undefined
  let dispose: (() => void) | undefined
  function close() {
    dispose?.()
    dispose = undefined
    active = undefined
  }
  function show(event: Event) {
    const button = (event.target as Element).closest<HTMLElement>('button[data-context-usage]')
    if (!button || active === button) return
    close()
    active = button
    dispose = open(button, close)
  }
  form.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'touch') show(e)
    },
    { signal },
  )
  form.addEventListener(
    'focusin',
    (e) => {
      if ((e.target as Element).matches(':focus-visible')) show(e)
    },
    { signal },
  )
  form.addEventListener('click', show, { signal })

  return () => {
    controller.abort()
    close()
  }
}
