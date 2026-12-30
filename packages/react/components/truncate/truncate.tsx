'use client'
import type { ComponentPropsWithoutRef } from 'react'
import { classes, connectTruncate, type TruncateOptions } from '@kit/core/truncate'

export function Truncate({
  className = '',
  children,
  variant,
  position,
  ...props
}: ComponentPropsWithoutRef<'span'> & TruncateOptions) {
  return (
    <span
      {...props}
      data-truncate-variant={variant}
      data-truncate-position={position}
      className={classes.root + ' ' + className}
      ref={connectTruncate}
    >
      <span className={classes.track}>
        <span>{children}</span>
      </span>
    </span>
  )
}
