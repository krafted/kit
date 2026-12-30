'use client'
import type { ComponentPropsWithoutRef } from 'react'
import { classes, connectShimmer, type ShimmerOptions } from '@kit/core/shimmer'

export function Shimmer({
  speed,
  children,
  className = '',
  ...props
}: ComponentPropsWithoutRef<'span'> & ShimmerOptions) {
  return (
    <span
      {...props}
      className={classes.root + ' ' + className}
      data-shimmer-speed={speed}
      ref={connectShimmer}
    >
      <span data-shimmer-band="">
        <span data-shimmer-text="">{children}</span>
      </span>
    </span>
  )
}
