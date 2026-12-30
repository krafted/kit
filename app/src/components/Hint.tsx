import { Tooltip } from '@kit/react/tooltip'
import type { ReactElement, ReactNode } from 'react'
export function Hint({ children, label }: { children: ReactElement; label: ReactNode }) {
  return (
    <Tooltip.Root>
      {children}
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip.Root>
  )
}
