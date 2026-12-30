'use client'
import { Menu } from '../menu/menu'
import type { ComponentProps } from 'react'
function Trigger(p: ComponentProps<'span'>) {
  return <span tabIndex={0} role="button" {...p} data-context-trigger="" aria-haspopup="menu" />
}
export const ContextMenu = { ...Menu, Trigger }
