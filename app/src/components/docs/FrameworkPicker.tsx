import { Menu } from '@kit/react/menu'
import { Check, ChevronsUpDown } from 'lucide-react'
import { frameworks } from '../../lib/frameworks'
import { useFramework } from '../../lib/preferences'

function Logo({ icon }: { icon: string }) {
  return <i aria-hidden style={{ maskImage: `url("${icon}")` }} />
}

export function FrameworkPicker() {
  const [current, select] = useFramework()
  return (
    <Menu.Root className="framework-picker">
      <Menu.Trigger variant="outline" aria-label={'Framework: ' + current.name}>
        <Logo icon={current.icon} />
        {current.name}
        <ChevronsUpDown size={15} aria-hidden />
      </Menu.Trigger>
      <Menu.Content aria-label="Framework">
        {frameworks.map((fw) => (
          <Menu.RadioItem
            key={fw.id}
            checked={fw.id === current.id}
            onClick={(event) => {
              select(fw.id)
              event.currentTarget.closest<HTMLElement>('#sections')?.hidePopover()
            }}
          >
            <Menu.Icon>
              <Logo icon={fw.icon} />
            </Menu.Icon>
            {fw.name}
            {fw.id === current.id && (
              <span className="chosen">
                <Check aria-hidden size={15} />
              </span>
            )}
          </Menu.RadioItem>
        ))}
      </Menu.Content>
    </Menu.Root>
  )
}
