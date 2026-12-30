'use client'
import type { ComponentPropsWithoutRef } from 'react'
import { glassClass, connectGlass } from '@kit/core/glass'
export function Glass({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      {...props}
      ref={(el) => {
        if (el) return connectGlass(el)
      }}
      className={glassClass + ' ' + className}
    />
  )
}
