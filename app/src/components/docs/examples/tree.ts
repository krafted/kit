import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react'
import { components } from './components'

type Props = Record<string, unknown>
export type Tree = Array<string | { kind: string; props: Props; children: Tree; key?: string }>
const names = new Map<unknown, string>()
for (const [name, value] of Object.entries(components)) {
  names.set(value, name)
  for (const [part, child] of Object.entries(value)) {
    if (!names.has(child)) names.set(child, name + '.' + part)
  }
}
function styles(value: Props) {
  const style = document.createElement('div').style
  for (const [key, item] of Object.entries(value)) {
    if (key.startsWith('--')) style.setProperty(key, String(item))
    else Object.assign(style, { [key]: item })
  }
  return style.cssText
}
function attributes(props: Props) {
  if ('className' in props) props.class = props.className
  delete props.className
  if (props.style) props.style = styles(props.style as Props)
}

type State = {
  slots: Map<string, ReactNode>
  refs: Map<string, unknown>
  form: Props
}
function slot(state: State, child: ReactNode, id = 'slot-' + state.slots.size) {
  state.slots.set(id, child)
  return { kind: 'span', props: { 'data-example-content': id }, children: [] }
}
function configure(state: State, kind: string, props: Props) {
  if (kind === 'Composer.Root') take(state.form, props, ['onSubmit', 'onKeyDownCapture'])
  if (kind === 'Composer.Input') take(state.form, props, ['value', 'defaultValue', 'onChange'])
}
function componentProps(state: State, kind: string, props: Props) {
  if (kind === 'Toggle') {
    props.checked = props.defaultChecked
    delete props.defaultChecked
  }
  if (kind === 'Command') {
    const icon = props.renderIcon as (item: { id: string }) => ReactNode
    props.renderIcon = (item: { id: string }) => slot(state, icon(item), 'icon-' + item.id)
  }
}
function remember(state: State, kind: string, ref: unknown) {
  if (ref) state.refs.set(kind, ref)
}
function element(state: State, child: ReactElement<Props>): Tree[number] {
  const kind = typeof child.type === 'string' ? child.type : names.get(child.type)
  if (!kind) return slot(state, child)
  const { children, ref, ...props } = child.props
  remember(state, kind, ref)
  attributes(props)
  configure(state, kind, props)
  componentProps(state, kind, props)
  const parts = list(state, children as ReactNode)
  return { kind: rootKind(kind, parts), props, children: parts, key: child.key as string | undefined }
}
function rootKind(kind: string, parts: Tree) {
  if (kind !== 'Menu.Root') return kind
  return parts.some((node) => typeof node !== 'string' && node.kind === 'ContextMenu.Trigger')
    ? 'ContextMenu.Root'
    : kind
}
function list(state: State, content: ReactNode): Tree {
  return Children.toArray(content).flatMap<Tree[number]>((child) => {
    if (!isValidElement<Props>(child)) return String(child)
    if (child.type === Fragment) return list(state, child.props.children as ReactNode)
    return element(state, child)
  })
}
// The docs own example state. Only the selected runtime creates Kit elements.
// Keep React-only decorations and demo controls in portal slots.
export function describe(children: ReactNode) {
  const state: State = { slots: new Map(), refs: new Map(), form: {} }
  return { ...state, tree: list(state, children) }
}
function take(target: Props, props: Props, keys: string[]) {
  for (const name of keys) {
    target[name] = props[name]
    delete props[name]
  }
}
export type Description = ReturnType<typeof describe>
