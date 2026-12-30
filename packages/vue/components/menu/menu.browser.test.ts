import { primitiveTests } from '../../../core/lib/primitive-contract'
import { Menu } from './menu'
import { Button } from '../button/button'
import { createApp, h } from 'vue'
primitiveTests((el, choose) => {
  const props = { shape: 'circle', variant: 'outline' } as const
  const app = createApp(() => [
    h(Button, props, () => 'A'),
    h(Button, { ...props, href: '#hello' }, () => 'B'),
    h(Button, { disabled: true }, () => 'C'),
    h(Button, { disabled: true, href: '#hello' }, () => 'D'),
    h(Button, { loading: true, variant: 'destructive', onClick: choose }, () => 'Delete'),
    h(Button, { loading: true, href: '#hello', onClick: choose }, () => 'Open'),
    h(Menu.Root, {}, () => [
      h(Menu.Trigger, { variant: 'outline', size: 'sm', shape: 'pill' }, () => 'Options'),
      h(Menu.Content, {}, () => [
        h(Menu.Item, {}, () => [h(Menu.Icon), 'One']),
        h(Menu.Item, { disabled: true }, () => 'Two'),
        h(Menu.Separator),
        h(Menu.RadioItem, { intent: 'destructive', checked: true, onClick: choose }, () => 'Three'),
      ]),
    ]),
  ])
  app.mount(el)
  return () => app.unmount()
})
