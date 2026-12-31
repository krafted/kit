'use client'
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { classes, connectPopover, type PopoverOptions } from '@kit/core/popover'
type Props = ComponentPropsWithoutRef<'span'>
function Root({ className = '', ...props }: Props) {
  const root = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => connectPopover(root.current!), [])
  return <span {...props} className={classes.root + ' ' + className} ref={root} />
}
function Content({
  children,
  className = '',
  side,
  align,
  activation,
  sideOffset,
  alignOffset,
  ...props
}: Props & PopoverOptions) {
  return (
    <span
      {...props}
      className={classes.content + ' ' + className}
      data-kit-popover=""
      role="region"
      popover="auto"
      data-activation={activation}
      data-side={side}
      data-align={align}
      data-side-offset={sideOffset}
      data-align-offset={alignOffset}
    >
      <span data-popover-body="">{children}</span>
    </span>
  )
}
export const Popover = { Root, Content }
