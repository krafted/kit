'use client'
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { classes, toolbarAttrs, toolbarClass, connectToolbar, type ToolbarOptions } from '@kit/core/toolbar'
type Props = ComponentPropsWithoutRef<'div'>
function Root({ orientation, material, size, className = '', ...props }: Props & ToolbarOptions) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => connectToolbar(ref.current!), [])
  return (
    <div
      {...props}
      ref={ref}
      role="toolbar"
      {...toolbarAttrs({ orientation, size, material })}
      className={toolbarClass(material) + ' ' + className}
    />
  )
}
function Group({ className = '', ...props }: Props) {
  return <div {...props} role="group" className={classes.group + ' ' + className} />
}
function Separator({ className = '', ...props }: ComponentPropsWithoutRef<'span'>) {
  return <span {...props} aria-hidden="true" className={classes.separator + ' ' + className} />
}
export const Toolbar = { Root, Group, Separator }
