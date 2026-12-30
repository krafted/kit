import type { Framework } from './frameworks'
export const primitives = ['button', 'menu', 'truncate'] as const
export type Primitive = (typeof primitives)[number]
export const labels = { button: 'Button', menu: 'Menu', composer: 'Composer', truncate: 'Truncate' }
const examples = {
  truncate: '<Truncate>Review the updated release notes before publishing.</Truncate>',
  button: '<Button variant="outline" size="md">Send</Button>',
  menu: `<Menu.Root>
  <Menu.Trigger size="sm" variant="outline">Actions</Menu.Trigger>
  <Menu.Content>
    <Menu.Item onClick={copy}>Copy</Menu.Item>
    <Menu.Item intent="destructive">Delete</Menu.Item>
  </Menu.Content>
</Menu.Root>`,
}
const lit = {
  truncate: 'Truncate({}, "Review the updated release notes before publishing.")',
  button: 'Button({ variant: "outline", size: "md" }, "Send")',
  menu: `Menu.Root(
  Menu.Trigger({ size: "sm", variant: "outline" }, "Actions"),
  Menu.Content({},
    Menu.Item({ onClick: copy }, "Copy"),
    Menu.Item({ intent: "destructive" }, "Delete"),
  ),
)`,
}
export function primitiveExample(name: Primitive, fw: Framework) {
  const header = `import { ${labels[name]} } from "@/components/${name}/${name}"`
  if (fw.id === 'lit') return [header, lit[name]]
  if (fw.id === 'vue') return [header, examples[name].replace('onClick={copy}', '@click="copy"')]
  return [header, examples[name]]
}
