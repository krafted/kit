import { primitiveTests } from '../../../core/lib/primitive-contract'
import { Menu } from './menu'
import { Button } from '../button/button'
import { render, nothing } from 'lit'
primitiveTests((el, choose) => {
  const props = { shape: 'circle', variant: 'outline' } as const
  render(
    [
      Button(props, 'A'),
      Button({ ...props, href: '#hello' }, 'B'),
      Button({ disabled: true }, 'C'),
      Button({ href: '#hello', disabled: true }, 'D'),
      Button({ loading: true, variant: 'destructive', onClick: choose }, 'Delete'),
      Button({ loading: true, href: '#hello', onClick: choose }, 'Open'),
      Menu.Root(
        Menu.Trigger({ variant: 'outline', size: 'sm', shape: 'pill' }, 'Options'),
        Menu.Content(
          {},
          Menu.Item({}, Menu.Icon(), 'One'),
          Menu.Item({ disabled: true }, 'Two'),
          Menu.Separator(),
          Menu.RadioItem({ intent: 'destructive', checked: true, onClick: choose }, 'Three'),
        ),
      ),
    ],
    el,
  )
  return () => {
    render(nothing, el)
  }
})
