import { Menu } from '../menu/menu'
import type { Handle, Props } from 'remix/component'
function Trigger(h: Handle<Props<'span'>>) {
  return () => <span tabIndex={0} role="button" {...h.props} data-context-trigger="" aria-haspopup="menu" />
}
export const ContextMenu = { ...Menu, Trigger }
