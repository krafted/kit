'use client'
import type { ComponentPropsWithoutRef } from 'react'
import { glassClass, connectGlass } from '@kit/core/glass'
export function Glass({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} ref={attach} className={glassClass + ' ' + className} />
}
function attach(node: HTMLDivElement | null) {
  if (node) return connectGlass(node)
}
