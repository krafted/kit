import { Menu } from '../menu/menu'
import type { JSX } from 'solid-js'
function Trigger(p: JSX.HTMLAttributes<HTMLSpanElement>) {
  return <span tabIndex={0} role="button" {...p} data-context-trigger="" aria-haspopup="menu" />
}
export const ContextMenu = { ...Menu, Trigger }
