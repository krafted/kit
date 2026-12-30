import type { Framework } from './frameworks'
export const primitives = ['button', 'menu', 'truncate', 'turn-trail'] as const
export type Primitive = (typeof primitives)[number]
export const labels = {
  'turn-trail': 'TurnTrail',
  button: 'Button',
  menu: 'Menu',
  composer: 'Composer',
  truncate: 'Truncate',
}
const examples = {
  'turn-trail': `<div style={{ position: "relative" }}>
  <div id="chat" style={{ overflow: "auto", height: "320px" }}>
    <div data-turn-id="intro">Plan the release</div>
    <div data-turn-id="notes">Write the changelog</div>
  </div>
  <TurnTrail.Root viewportId="chat" side="left" align="center"
    onTurnSelect={jumpToTurn}>
    <TurnTrail.Segment value="intro" label="Turn 1">
      Plan the release
    </TurnTrail.Segment>
    <TurnTrail.Segment value="notes" label="Turn 2">
      Write the changelog
    </TurnTrail.Segment>
  </TurnTrail.Root>
</div>`,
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
  'turn-trail': `TurnTrail.Root(
  { viewportId: "chat", side: "left", align: "center",
    onTurnSelect: jumpToTurn },
  TurnTrail.Segment({ value: "intro", label: "Turn 1" }, "Plan the release"),
  TurnTrail.Segment({ value: "notes", label: "Turn 2" }, "Write the changelog"),
)`,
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
  const header = usageHeader(name)
  if (fw.id === 'lit') return [header, lit[name]]
  if (fw.id === 'vue') return [header, vueExample(examples[name])]
  return [header, examples[name]]
}

function vueExample(example: string) {
  return example
    .replace('onClick={copy}', '@click="copy"')
    .replace('onTurnSelect={jumpToTurn}', '@turn-select="jumpToTurn"')
    .replace('style={{ position: "relative" }}', 'style="position:relative"')
    .replace('style={{ overflow: "auto", height: "320px" }}', 'style="overflow:auto;height:320px"')
}

function usageHeader(name: Primitive) {
  const header = `import { ${labels[name]} } from "@/components/${name}/${name}"`
  if (name !== 'turn-trail') return header
  return (
    header +
    `

function jumpToTurn(value: string) {
  const chat = document.getElementById("chat")!
  const selector = '[data-turn-id="' + CSS.escape(value) + '"]'
  const turn = chat.querySelector(selector)!
  const box = turn.getBoundingClientRect()
  const viewport = chat.getBoundingClientRect()
  const delta = box.bottom > viewport.bottom
    ? Math.floor(box.bottom - viewport.bottom)
    : Math.ceil(box.top - viewport.top)
  chat.scrollBy({ top: delta })
}`
  )
}
