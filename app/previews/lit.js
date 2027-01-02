import '@kit/native/dialog'
import '@kit/native/accordion'
import '@kit/native/composer'
import '@kit/native/button'
import '@kit/native/menu'
import '@kit/native/selection-group'
import '@kit/native/crossfade'
import '@kit/native/shimmer'
import '@kit/native/table'
import '@kit/native/tabs'
import '@kit/native/turn-trail'
import '@kit/native/truncate'
import '@kit/native/field'
import '@kit/native/badge'
import '@kit/native/kbd'
import '@kit/native/questionnaire'
import '@kit/native/queue'
import '@kit/native/lightbox'
import '@kit/native/highlight'
import '@kit/native/slider'
import '@kit/native/toggle'
import '@kit/native/suggestion-menu'
import '@kit/native/glass'
import '@kit/native/toolbar'
import '@kit/native/popover'
import '@kit/native/tooltip'
import '@kit/native/segmented-control'
import '@kit/native/command'
import '@kit/native/context-menu'
import { render, nothing } from 'lit'
import { html, unsafeStatic } from 'lit/static-html.js'
import { ref } from 'lit/directives/ref.js'
import { repeat } from 'lit/directives/repeat.js'

const names = {
  'SegmentedControl.Item': 'segment',
  'TurnTrail.Segment': 'turn-segment',
  'SelectionGroup.Action': 'selection-action',
  'SelectionGroup.Toolbar': 'selection-toolbar',
}
function tag(kind) {
  if (/^[a-z]/.test(kind)) return kind
  const name = kind
    .replace(/\.Root$/, '')
    .replace('.', '-')
    .replace(/([a-z])([A-Z])/g, '$1-$2')
  return 'kit-' + (names[kind] ?? name.toLowerCase())
}

const events = {
  onSelect: 'command-select',
  onDismiss: 'dismiss',
  onTurnSelect: 'turn-select',
  onValueChange: 'value-change',
  onOrderChange: 'order-change',
  onReorder: 'reorder',
  onSubmit: 'answers-submit',
  onStop: 'stop',
}
const setters = {
  class: (el, value) => el.classList.add(...value.split(/\s+/).filter(Boolean)),
  style: (el, value) => {
    const transparent = el.style.display === 'contents'
    el.style.cssText = value
    if (transparent && !el.style.display) el.style.display = 'contents'
  },
  'aria-label': (el, value) => {
    el.label = value
    el.setAttribute('aria-label', value)
  },
  renderIcon: (el, value) => (el.renderIcon = (item) => view(value(item))),
  onClick: click,
}
function setProp(el, name, value, signal) {
  if (setters[name]) return setters[name](el, value, signal)
  if (/^(aria-|data-|role$)/.test(name)) return el.setAttribute(name, String(value))
  property(el, name, value, signal)
}
function property(el, name, value, signal) {
  if (events[name] && el.localName !== 'kit-suggestion-menu') return listen(el, name, value, signal)
  el[name] = value
}
function click(el, handler, signal) {
  if (el.localName === 'kit-selection-action') {
    el.addEventListener('selection-action', (e) => handler(e.detail), { signal })
  } else el.addEventListener('click', handler, { signal })
}
function listen(el, name, handler, signal) {
  if (!handler) return
  el.addEventListener(
    events[name],
    (e) => {
      if (name === 'onReorder') handler(e.detail.from, e.detail.to)
      else handler(e.detail)
    },
    { signal },
  )
}
function configure({ props, kind }) {
  const events = new AbortController()
  return ref((el) => {
    if (!el) return events.abort()
    setup(el, kind, props)
    applyProps(el, props, events.signal)
  })
}
function setup(el, kind, props) {
  if (kind === 'Composer.Root') el.working = !!props.onStop
  if (kind === 'Questionnaire') el.dismissible = !!props.onDismiss
}
function applyProps(el, props, signal) {
  for (const [name, value] of Object.entries(props)) setProp(el, name, value, signal)
}
function view(node) {
  if (typeof node === 'string') return node
  if (node.kind === 'Table')
    return html`<kit-table ${configure(node)}
      ><table>
        ${list(node.children)}
      </table></kit-table
    >`
  return elementView(node)
}
function elementView(node) {
  if (node.kind === 'br') return html`<br />`
  const type = unsafeStatic(tag(node.kind))
  return html`<${type} ${configure(node)}>${list(node.children)}</${type}>`
}
function list(nodes) {
  return repeat(nodes, (node, i) => node.key ?? i, view)
}
export function mount(host) {
  return { update: (tree) => render(list(tree), host), destroy: () => render(nothing, host) }
}
