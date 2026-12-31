import { createSignal, createComponent, createMemo, untrack, Index } from 'solid-js'
import { Dynamic, render } from 'solid-js/web'
import { component } from './components'

function list(nodes) {
  return createComponent(Index, {
    get each() {
      return nodes()
    },
    children: (entry) => {
      const kind = createMemo(() => entry().kind)
      return createMemo(() => (kind() ? untrack(() => element(entry)) : entry()))
    },
  })
}
function element(entry) {
  const hasChildren = entry().children.length > 0
  const props = {
    component: component(entry().kind),
    get children() {
      return hasChildren ? list(() => entry().children) : undefined
    },
  }
  const attrs = entry().props
  if (attrs.renderIcon) props.renderIcon = (item) => element(() => attrs.renderIcon(item))
  for (const name of Object.keys(attrs).filter((key) => key !== 'renderIcon')) {
    Object.defineProperty(props, name, { enumerable: true, get: () => entry().props[name] })
  }
  return createComponent(Dynamic, props)
}
export function mount(host) {
  const [tree, setTree] = createSignal([])
  const destroy = render(() => list(tree), host)
  return { update: setTree, destroy }
}
