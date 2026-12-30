'use client'
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { classes, connectSegments, type SegmentOptions } from '@kit/core/segmented-control'
type Props = Omit<ComponentPropsWithoutRef<'div'>, 'defaultValue'> & SegmentOptions
function Root({ value, defaultValue, onValueChange, className = '', ...props }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const change = useRef(onValueChange)
  useLayoutEffect(() => {
    change.current = onValueChange
  })
  useLayoutEffect(() => connectSegments(ref.current!, (v) => change.current?.(v)), [])
  return (
    <div
      {...props}
      ref={ref}
      role="radiogroup"
      data-segments=""
      data-default={defaultValue}
      data-value={value}
      className={classes.root + ' ' + className}
    />
  )
}
function Item({ className = '', ...props }: ComponentPropsWithoutRef<'button'> & { value: string }) {
  return (
    <button
      aria-checked={false}
      tabIndex={-1}
      {...props}
      type="button"
      role="radio"
      className={classes.item + ' ' + className}
    />
  )
}
export const SegmentedControl = { Root, Item }
