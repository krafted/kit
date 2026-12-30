import type { ComponentProps } from 'react'
import { badgeVariants, type BadgeOptions } from '@kit/core/badge'
export function Badge({ variant, className = '', ...props }: ComponentProps<'span'> & BadgeOptions) {
  return <span {...props} className={badgeVariants({ variant }) + ' ' + className} />
}
