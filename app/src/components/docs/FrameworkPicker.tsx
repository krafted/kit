import { useLayoutEffect } from 'react'
import { Menu } from '@kit/react/menu'
import { Check, ChevronsUpDown } from 'lucide-react'
import { frameworks } from '../../lib/frameworks'
import { useFramework } from '../../lib/preferences'

function Logo({ icon }: { icon: string }) {
  return <img src={icon} width={16} height={16} alt="" />
}

export function FrameworkPicker() {
  const [current, select] = useFramework()
  useLayoutEffect(() => {
    if (document.documentElement.dataset.initialFramework === current.id)
      delete document.documentElement.dataset.initialFramework
  }, [current])
  return (
    <Menu.Root className="framework-picker">
      <Menu.Trigger variant="outline" aria-label={'Framework: ' + current.name}>
        {frameworks.map((fw) => (
          <span className="framework-option" key={fw.id} data-id={fw.id} hidden={fw.id !== current.id}>
            <Logo icon={fw.icon} />
            {fw.name}
          </span>
        ))}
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
