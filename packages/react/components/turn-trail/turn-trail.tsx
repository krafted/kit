'use client'
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import {
  classes,
  placement,
  connectTrail,
  type TrailOptions,
  type SegmentOptions,
} from '@kit/core/turn-trail'
type Props = TrailOptions & ComponentPropsWithoutRef<'nav'>
function Root({
  viewportId,
  side,
  align,
  label = 'Chat turns',
  onTurnSelect,
  className = '',
  ...props
}: Props) {
  const root = useRef<HTMLElement>(null)
  const callback = useRef(onTurnSelect)
  useLayoutEffect(() => {
    callback.current = onTurnSelect
  }, [onTurnSelect])
  useLayoutEffect(() => connectTrail(root.current!, (value) => callback.current?.(value)), [viewportId])
  return (
    <nav
      aria-label={label}
      {...props}
      ref={root}
      data-turn-trail=""
      data-viewport={viewportId}
      data-side={placement({ side, align }).side}
      data-align={placement({ side, align }).align}
      className={classes.root + ' ' + className}
    />
  )
}
function Segment({
  value,
  label,
  size,
  children,
  className = '',
  ...props
}: SegmentOptions & ComponentPropsWithoutRef<'button'>) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className={classes.segment + ' ' + className}
      data-value={value}
      data-size={size}
    >
      <span popover="manual" className={classes.preview} dir="auto">
        <span data-preview-label="">{children ?? label}</span>
      </span>
    </button>
  )
}
export const TurnTrail = { Root, Segment }
