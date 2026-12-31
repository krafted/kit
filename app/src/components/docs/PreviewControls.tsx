import { useSetting } from './DemoSource'
import { createContext, useContext, type ReactNode } from 'react'
import { Menu } from '@kit/react/menu'
import { Check, ChevronDown } from 'lucide-react'
import type { Side, Align } from '@kit/core/selection-group'
import './preview-controls.css'
type Props = { side: Side; align: Align; setSide: (value: Side) => void; setAlign: (value: Align) => void }
export function PlacementControls({ side, align, setSide, setAlign }: Props) {
  return (
    <PreviewControls>
      <Choice
        label="Side"
        options={['left', 'right', 'top', 'bottom'] as const}
        value={side}
        change={setSide}
      />
      <Choice label="Align" options={['start', 'center', 'end'] as const} value={align} change={setAlign} />
    </PreviewControls>
  )
}
type ChoiceProps<T extends string> = {
  label: string
  options: readonly T[]
  value: T
  change: (v: T) => void
}
export function Choice<T extends string>({ label, options, value, change }: ChoiceProps<T>) {
  useSetting(label, value)
  return (
    <Menu.Root>
      <Menu.Trigger variant="outline" size="sm" aria-label={label + ' ' + value}>
        <span>{label}</span> {value} <ChevronDown size={13} aria-hidden />
      </Menu.Trigger>
      <Menu.Content side="top" aria-label={label}>
        {options.map((option) => (
          <Menu.RadioItem key={option} checked={option === value} onClick={() => change(option)}>
            {option === value && (
              <Menu.Icon>
                <Check size={14} />
              </Menu.Icon>
            )}
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </Menu.RadioItem>
        ))}
      </Menu.Content>
    </Menu.Root>
  )
}

export const ShowControls = createContext(true)
export function PreviewControls({ children }: { children: ReactNode }) {
  if (!useContext(ShowControls)) return null
  return (
    <div className="preview-controls" role="group" aria-label="Preview settings">
      <div>{children}</div>
    </div>
  )
}
