import { h, render } from 'vue'
import { component } from './components'

function view(node) {
  if (typeof node === 'string') return node
  return componentNode(node)
}
function componentNode(node) {
  const { kind, props, key, children } = node
  const type = component(kind)
  const { renderIcon, ...attrs } = props
  const content = () => children.map(view)
  if (typeof type === 'string') return h(type, { ...attrs, key }, content())
  return h(type, { ...attrs, key }, slotsFor(children, content, renderIcon))
}
function slotsFor(children, content, renderIcon) {
  const slots = children.length ? { default: content } : {}
  if (renderIcon) slots.icon = ({ item }) => view(renderIcon(item))
  return slots
}
export function mount(host) {
  return {
    update: (tree) => render(h('kit-example-root', tree.map(view)), host),
    destroy: () => render(null, host),
  }
}
