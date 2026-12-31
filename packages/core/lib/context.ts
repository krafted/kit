import { bindPopover, classes } from '../components/popover/popover'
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

function attach(button: HTMLElement) {
  const panel = node('div')
  panel.className = classes.content + ' ak-context-panel'
  panel.popover = 'auto'
  panel.role = 'region'
  panel.ariaLabel = 'Context usage'
  Object.assign(panel.dataset, {
    kitPopover: '',
    activation: 'hover',
    side: 'top',
    align: 'end',
    alignOffset: '24',
  })
  const body = node('section')
  panel.append(body)
  const refresh = () => {
    body.replaceChildren()
    breakdown(body, JSON.parse(button.dataset.contextUsage!))
  }
  panel.addEventListener('beforetoggle', (e) => {
    if (e.newState === 'open') refresh()
  })
  button.after(panel)
  const release = bindPopover(button, panel)
  const observer = new MutationObserver(() => {
    if (panel.matches(':popover-open')) refresh()
  })
  observer.observe(button, { attributes: true, attributeFilter: ['data-context-usage'] })
  return () => {
    observer.disconnect()
    release()
    panel.remove()
  }
}
export function contextEvents(form: HTMLElement) {
  let current: HTMLElement | null = null
  let release = () => {}
  function sync() {
    const button = form.querySelector<HTMLElement>('button[data-context-usage]')
    if (button === current) return
    release()
    current = button
    if (button) release = attach(button)
  }
  const observer = new MutationObserver(sync)
  observer.observe(form, { childList: true, subtree: true })
  sync()
  return () => {
    observer.disconnect()
    release()
  }
}
