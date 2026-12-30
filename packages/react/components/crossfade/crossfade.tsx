'use client'
import type { ComponentPropsWithoutRef } from 'react'
import { classes, connectCrossfade, type CrossfadeOptions } from '@kit/core/crossfade'

export function Crossfade({
  duration,
  children,
  className = '',
  ...props
}: ComponentPropsWithoutRef<'span'> & CrossfadeOptions) {
  return (
    <span
      {...props}
      className={classes.root + ' ' + className}
      data-crossfade-duration={duration}
      ref={connectCrossfade}
    >
      <span data-crossfade-current="">{children}</span>
    </span>
  )
}
