import { vueScript, vueTemplate } from './snippets'
import type { Framework } from './frameworks'
export const primitives = [
  'badge',
  'kbd',
  'glass',
  'context-menu',
  'questionnaire',
  'tooltip',
  'segmented-control',
  'command',
  'button',
  'menu',
  'selection-group',
  'crossfade',
  'shimmer',
  'tabs',
  'truncate',
  'turn-trail',
] as const
export type Primitive = (typeof primitives)[number]
const symbols = {
  'segmented-control': 'SegmentedControl',
  tooltip: 'Tooltip',
  glass: 'Glass',
  'context-menu': 'ContextMenu',
  questionnaire: 'Questionnaire',
  kbd: 'Kbd',
  badge: 'Badge',
  command: 'Command',
  crossfade: 'Crossfade',
  shimmer: 'Shimmer',
  tabs: 'Tabs',
  'selection-group': 'SelectionGroup',
  'turn-trail': 'TurnTrail',
  button: 'Button',
  menu: 'Menu',
  composer: 'Composer',
  truncate: 'Truncate',
}
export const labels = {
  ...symbols,
  'context-menu': 'Context menu',
  'segmented-control': 'Segmented control',
  'selection-group': 'Selection group',
  'turn-trail': 'Turn trail',
}
const examples = {
  'context-menu': `<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click here</ContextMenu.Trigger>
  <ContextMenu.Content>
    <ContextMenu.Item onClick={duplicate}>Duplicate</ContextMenu.Item>
  </ContextMenu.Content>
</ContextMenu.Root>`,
  glass: '<Glass>Preview</Glass>',
  questionnaire: '<Questionnaire questions={questions} onSubmit={save} />',
  tooltip: `<Tooltip.Root>
  <button type="button">Save</button>
  <Tooltip.Content side="top">Save changes</Tooltip.Content>
</Tooltip.Root>`,
  'segmented-control': `<SegmentedControl.Root aria-label="View" defaultValue="list">
  <SegmentedControl.Item value="list">List</SegmentedControl.Item>
  <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
</SegmentedControl.Root>`,
  kbd: '<Kbd keys={["Command", "K"]} />',
  badge: '<Badge variant="accent">Current</Badge>',
  command: '<Command items={items} onSelect={select} />',
  crossfade: '<Crossfade role="status">{status}</Crossfade>',
  shimmer: '<Shimmer speed={120}>Thinking…</Shimmer>',
  tabs: `<Tabs.Root variant="underline" defaultValue="files">
  <Tabs.List aria-label="Workspace">
    <Tabs.Trigger value="files">Files</Tabs.Trigger>
    <Tabs.Item>
      <Tabs.Trigger value="pulls">Pull requests</Tabs.Trigger>
      <Tabs.Badge>2</Tabs.Badge>
      <Tabs.Preview>Two open pull requests</Tabs.Preview>
    </Tabs.Item>
  </Tabs.List>
  <Tabs.Content value="files">Project files</Tabs.Content>
  <Tabs.Content value="pulls">Open pull requests</Tabs.Content>
</Tabs.Root>`,
  'selection-group': `<SelectionGroup.Root>
  <p>Select a passage to add it to your conversation.</p>
  <SelectionGroup.Toolbar side="top" align="center">
    <SelectionGroup.Action onClick={addToChat}>
      Add to chat
    </SelectionGroup.Action>
    <SelectionGroup.Action onClick={addToSideChat}>
      Add to side chat
    </SelectionGroup.Action>
  </SelectionGroup.Toolbar>
</SelectionGroup.Root>`,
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
  'segmented-control': `SegmentedControl.Root({ label: "View", defaultValue: "list" },
  SegmentedControl.Item({ value: "list" }, "List"),
  SegmentedControl.Item({ value: "grid" }, "Grid"),
)`,
  tooltip:
    'Tooltip.Root(html`<button type="button">Save</button>`, Tooltip.Content({ side: "top" }, "Save changes"))',
  'context-menu': `ContextMenu.Root(
  ContextMenu.Trigger({}, "Right-click here"),
  ContextMenu.Content({},
    ContextMenu.Item({ onClick: duplicate }, "Duplicate")
  )
)`,
  glass: 'Glass({}, "Preview")',
  questionnaire: 'Questionnaire({ questions, onSubmit: save })',
  kbd: 'Kbd({keys:["Command", "K"]})',
  badge: 'Badge({ variant: "accent" }, "Current")',
  command: 'Command({ items, onSelect: select })',
  crossfade: 'Crossfade({ role: "status" }, status)',
  shimmer: 'Shimmer({ speed: 120 }, "Thinking…")',
  tabs: `Tabs.Root({ variant: "underline", defaultValue: "files" },
  Tabs.List({ label: "Workspace" },
    Tabs.Trigger({ value: "files" }, "Files"),
    Tabs.Item(
      Tabs.Trigger({ value: "pulls" }, "Pull requests"),
      Tabs.Badge(2),
      Tabs.Preview("Two open pull requests"),
    ),
  ),
  Tabs.Content({ value: "files" }, "Project files"),
  Tabs.Content({ value: "pulls" }, "Open pull requests"),
)`,
  'selection-group': `SelectionGroup.Root(
  "Select a passage to add it to your conversation.",
  SelectionGroup.Toolbar({ side: "top", align: "center" },
    SelectionGroup.Action({ onClick: addToChat }, "Add to chat"),
    SelectionGroup.Action({ onClick: addToSideChat }, "Add to side chat"),
  ),
)`,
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
const commandHeader = `import { Command, type CommandItem } from "@/components/command/command"

const items: CommandItem[] = [
  { id: "sidebar", label: "Toggle sidebar", group: "Suggested" },
  {
    id: "open", label: "Open in", badge: 2,
    children: [
      { id: "editor", label: "Editor" },
      { id: "browser", label: "Browser" }
    ]
  }
]

function select(item: CommandItem) {
  console.log(item.id)
}`
function exampleHeader(name: Primitive) {
  if (name === 'questionnaire')
    return (
      usageHeader(name) +
      `
import type { Answers } from "@/components/questionnaire/questionnaire"

const questions = [{
  id: "theme",
  prompt: "Which theme should the preview use?",
  options: [
    { label: "Dark", value: "dark", recommended: true },
    { label: "Light", value: "light" }
  ]
}]

function save(answers: Answers) {
  console.log(answers.theme)
}`
    )
  return name === 'command' ? commandHeader : usageHeader(name)
}
function primitiveHeader(name: Primitive) {
  if (name === 'crossfade') return usageHeader(name) + '\n\nconst status = "Saved"'
  return (
    exampleHeader(name) +
    (name === 'context-menu' ? '\n\nfunction duplicate() { console.log("Duplicate") }' : '')
  )
}
export function primitiveExample(name: Primitive, fw: Framework) {
  const header = primitiveHeader(name)
  if (fw.id === 'svelte') return svelteExample(name, header)
  if (fw.id === 'lit') return [litHeader(name, header), lit[name]]
  return templateExample(fw, header, examples[name])
}

function litHeader(name: Primitive, header: string) {
  return name === 'tooltip' ? 'import { html } from "lit"\n' + header : header
}
function templateExample(fw: Framework, header: string, example: string) {
  if (fw.id === 'vue') return [vueScript(header), vueTemplate(vueExample(example))]
  return jsxExample(fw, header, example)
}
function jsxExample(fw: Framework, header: string, example: string) {
  if (fw.id === 'remix') {
    const body = example
      .split('\n')
      .map((line) => '    ' + line)
      .join('\n')
    const setup = example.includes('onClick={copy}')
      ? '\n\nfunction copy() { return navigator.clipboard.writeText("Hello") }'
      : ''
    return [
      header + setup,
      `export function Example() {
  return () => (
${body}
  )
}`,
    ]
  }
  return [header, example]
}

function svelteExample(name: Primitive, header: string) {
  let body = examples[name]
    .replace('onClick={duplicate}', 'onclick={duplicate}')
    .replace('style={{ position: "relative" }}', 'style="position:relative"')
    .replace('style={{ overflow: "auto", height: "320px" }}', 'style="overflow:auto;height:320px"')
  if (name === 'menu') {
    body = body.replace('onClick={copy}', 'onclick={copy}')
    header += '\n\nfunction copy() { return navigator.clipboard.writeText("Hello") }'
  }
  return ['<script lang="ts">\n' + header + '\n</script>', body]
}
function vueExample(example: string) {
  return example
    .replace('questions={questions} onSubmit={save}', ':questions="questions" :on-submit="save"')
    .replace('items={items} onSelect={select}', ':items="items" @select="select"')
    .replace('keys={["Command", "K"]}', `:keys="['Command', 'K']"`)
    .replace('{status}', '{{ status }}')
    .replace('speed={120}', ':speed="120"')
    .replace(/onClick=\{(\w+)\}/g, '@click="$1"')
    .replace('onTurnSelect={jumpToTurn}', '@turn-select="jumpToTurn"')
    .replace('style={{ position: "relative" }}', 'style="position:relative"')
    .replace('style={{ overflow: "auto", height: "320px" }}', 'style="overflow:auto;height:320px"')
}

function usageHeader(name: Primitive) {
  const header = `import { ${symbols[name]} } from "@/components/${name}/${name}"`
  if (name === 'selection-group')
    return (
      header +
      `

function addToChat(text: string) {
  console.log("Chat", text)
}

function addToSideChat(text: string) {
  console.log("Side chat", text)
}`
    )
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
