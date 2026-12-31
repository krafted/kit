import { createRoot, on } from 'remix/component'
import { jsx } from 'remix/component/jsx-runtime'
import { component } from './components'

function view(node) {
  if (typeof node === 'string') return node
  return componentNode(node)
}
function attributes(kind, props) {
  if (kind !== 'Toggle') return { ...props }
  const { checked, ...rest } = props
  return { ...rest, defaultChecked: checked }
}
function componentNode(node) {
  const { kind, props, key, children } = node
  const attrs = attributes(kind, props)
  if (props.renderIcon) attrs.renderIcon = (item) => view(props.renderIcon(item))
  return renderNode(kind, attrs, children, key)
}
function renderNode(kind, attrs, children, key) {
  if (kind === 'Tabs.Close') {
    attrs.mix = on('click', attrs.onClick)
    delete attrs.onClick
  }
  return jsx(component(kind), { ...attrs, children: children.length ? children.map(view) : undefined }, key)
}
export function mount(host) {
  const root = createRoot(host)
  return { update: (tree) => root.render(tree.map(view)), destroy: () => root.dispose() }
}
