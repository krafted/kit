'use client'
import type { ComponentPropsWithoutRef } from 'react'
import { classes, connectTruncate } from '@kit/core/truncate'

export function Truncate({ className = '', children, ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span {...props} className={classes.root + ' ' + className} ref={connectTruncate}>
      <span className={classes.track}>
        <span>{children}</span>
      </span>
    </span>
  )
}
