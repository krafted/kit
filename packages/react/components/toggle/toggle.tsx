'use client'
import type { ComponentProps } from 'react'
import { connectToggle, toggleClass, thumbClass, type ToggleSize } from '@kit/core/toggle'
type Props = Omit<ComponentProps<'input'>, 'type' | 'size' | 'role' | 'children'> & { size?: ToggleSize }
export function Toggle({ size = 'md', className = '', style, ...props }: Props) {
  return (
    <span className={toggleClass + ' ' + className} style={style} data-size={size} ref={connectToggle}>
      <input {...props} type="checkbox" role="switch" />
      <span aria-hidden="true" className={thumbClass} />
    </span>
  )
}
