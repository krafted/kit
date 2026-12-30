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
      <Menu.Root>
        <Menu.Trigger>Options</Menu.Trigger>
        <Menu.Content>
          <Menu.Item>One</Menu.Item>
          <Menu.Item disabled>Two</Menu.Item>
          <Menu.RadioItem checked onClick={choose}>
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
