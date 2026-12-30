import { primitiveTests } from '../../../core/lib/primitive-contract'
import { Menu } from './menu'
import { Button } from '../button/button'
import { createRoot } from 'react-dom/client'
primitiveTests((el, choose) => {
  const view = () => (
    <>
      <Button shape="circle" variant="outline">
        A
      </Button>
      <Button href="#hello" shape="circle" variant="outline">
        B
      </Button>
      <Button disabled>C</Button>
      <Button disabled href="#hello">
        D
      </Button>
      <Button loading variant="destructive" onClick={choose}>
        Delete
      </Button>
      <Button loading href="#hello" onClick={choose}>
        Open
      </Button>
      <Menu.Root>
        <Menu.Trigger variant="outline" shape="pill" size="sm">
          Options
        </Menu.Trigger>
        <Menu.Content>
          <Menu.Item>
            <Menu.Icon />
            One
          </Menu.Item>
          <Menu.Item disabled>Two</Menu.Item>
          <Menu.Separator />
          <Menu.RadioItem intent="destructive" checked onClick={choose}>
            Three
          </Menu.RadioItem>
        </Menu.Content>
      </Menu.Root>
    </>
  )
  const root = createRoot(el)
  root.render(view())
  return () => root.unmount()
})
