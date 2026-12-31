import { type Handle, type Props, ref } from 'remix/component'
import { classes, toolbarAttrs, toolbarClass, connectToolbar, type ToolbarOptions } from '@kit/core/toolbar'
function Root(h: Handle<Props<'div'> & ToolbarOptions>) {
  return () => {
    const { orientation, material, size, ...p } = h.props
    return (
      <div
        {...p}
        role="toolbar"
        {...toolbarAttrs({ orientation, size, material })}
        class={[toolbarClass(material), p.class].join(' ')}
        mix={[
          p.mix,
          ref((node, signal) => signal.addEventListener('abort', connectToolbar(node as HTMLElement))),
        ]}
      />
    )
  }
}
function Group(h: Handle<Props<'div'>>) {
  return () => <div {...h.props} role="group" class={[classes.group, h.props.class].join(' ')} />
}
function Separator(h: Handle<Props<'span'>>) {
  return () => <span {...h.props} aria-hidden="true" class={[classes.separator, h.props.class].join(' ')} />
}
export const Toolbar = { Root, Group, Separator }
