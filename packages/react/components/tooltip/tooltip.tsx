'use client'
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { classes, connectTooltip, type TooltipOptions } from '@kit/core/tooltip'
type Props = ComponentPropsWithoutRef<'span'>
function Root({ className = '', ...props }: Props) {
  const root = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => connectTooltip(root.current!), [])
  return <span {...props} className={classes.root + ' ' + className} ref={root} />
}
function Content({
  children,
  className = '',
  side,
  align,
  sideOffset,
  alignOffset,
  ...props
}: Props & TooltipOptions) {
  return (
    <span
      {...props}
      className={classes.content + ' ' + className}
      data-kit-tip=""
      role="tooltip"
      popover="manual"
      data-side={side}
      data-align={align}
      data-side-offset={sideOffset}
      data-align-offset={alignOffset}
    >
      <span data-tip-label="">{children}</span>
    </span>
  )
}
export const Tooltip = { Root, Content }
