import { queueExamples } from './queue-examples'
import { vueScript, vueTemplate } from './snippets'
import type { Framework } from './frameworks'
export const primitives = [
  'field',
  'badge',
  'kbd',
  'glass',
  'context-menu',
  'questionnaire',
  'queue',
  'suggestion-menu',
  'lightbox',
  'highlight',
  'slider',
  'toggle',
  'accordion',
  'dialog',
  'toolbar',
  'popover',
  'tooltip',
  'segmented-control',
  'command',
  'button',
  'menu',
  'selection-group',
  'crossfade',
  'shimmer',
  'table',
  'tabs',
  'truncate',
  'turn-trail',
] as const
export type Primitive = (typeof primitives)[number]
const symbols = {
  'segmented-control': 'SegmentedControl',
  accordion: 'Accordion',
  dialog: 'Dialog',
  toolbar: 'Toolbar',
  popover: 'Popover',
  tooltip: 'Tooltip',
  glass: 'Glass',
  'context-menu': 'ContextMenu',
  questionnaire: 'Questionnaire',
  queue: 'Queue',
  'suggestion-menu': 'SuggestionMenu',
  lightbox: 'Lightbox',
  highlight: 'Highlight',
  slider: 'Slider',
  toggle: 'Toggle',
  kbd: 'Kbd',
  field: 'Field',
  badge: 'Badge',
  command: 'Command',
  crossfade: 'Crossfade',
  shimmer: 'Shimmer',
  table: 'Table',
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
  'suggestion-menu': 'Suggestion menu',
  'context-menu': 'Context menu',
  'segmented-control': 'Segmented control',
  'selection-group': 'Selection group',
  'turn-trail': 'Turn trail',
}
const examples = {
  field: '<Field><label>Email address<input type="email" name="email" required /></label></Field>',
  highlight: '<Highlight text="Project notes" query="prj" />',
  slider: '<Slider size="md" aria-label="Playback position" />',
  toggle: '<Toggle size="md" name="alerts" aria-label="Notifications" />',
  'suggestion-menu': `<Composer.Root>
  <Composer.Addon><SuggestionMenu items={items} /></Composer.Addon>
  <Composer.Box>
    <Composer.Input aria-label="Message" />
    <Composer.Toolbar><Composer.Action /></Composer.Toolbar>
  </Composer.Box>
</Composer.Root>`,
  lightbox: `<Lightbox.Root aria-label="Gallery">
  <Lightbox.Trigger src="/lake.jpg" alt="Lake">
    <img src="/lake.jpg" width="80" alt="" />
  </Lightbox.Trigger>
  <Lightbox.Trigger src="/flower.mp4" alt="Flower" kind="video">
    Play video
  </Lightbox.Trigger>
</Lightbox.Root>`,
  'context-menu': `<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click or long-press here</ContextMenu.Trigger>
  <ContextMenu.Content>
    <ContextMenu.Item onClick={duplicate}>Duplicate</ContextMenu.Item>
  </ContextMenu.Content>
</ContextMenu.Root>`,
  glass: '<Glass>Preview</Glass>',
  questionnaire: '<Questionnaire questions={questions} onSubmit={save} />',
  accordion: `<Accordion.Root>
  <Accordion.Item label="Delivery">Allow three business days.</Accordion.Item>
  <Accordion.Item label="Returns">Return within 30 days.</Accordion.Item>
</Accordion.Root>`,
  dialog: `<Dialog.Root>
  <Dialog.Trigger>Details</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Title>Delivery</Dialog.Title>
    <Dialog.Description>Allow three business days.</Dialog.Description>
    <Dialog.Close>Done</Dialog.Close>
  </Dialog.Content>
</Dialog.Root>`,
  toolbar: `<Toolbar.Root aria-label="Zoom">
  <Toolbar.Group>
    <button type="button" aria-label="Zoom out">−</button>
    <button type="button">100%</button>
    <button type="button" aria-label="Zoom in">+</button>
  </Toolbar.Group>
  <Toolbar.Separator />
  <button type="button">Fit</button>
</Toolbar.Root>`,
  popover: `<Popover.Root>
  <button type="button">Project details</button>
  <Popover.Content aria-label="Project details">12 files · Updated today</Popover.Content>
</Popover.Root>`,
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
  table: `<Table aria-label="Projects">
  <thead><tr><th scope="col">Project</th><th scope="col">Status</th><th scope="col" align="right">Files</th></tr></thead>
  <tbody>
    <tr><td>Atlas</td><td>Active</td><td align="right">128</td></tr>
    <tr><td>Bloom</td><td>In review</td><td align="right">42</td></tr>
    <tr><td>Harbor</td><td>Draft</td><td align="right">9</td></tr>
  </tbody>
</Table>`,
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
  truncate:
    '<Truncate variant="ellipsis" position="middle">~/Code/web/kit/packages/react/components/truncate/truncate.tsx</Truncate>',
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
  field: '<kit-field><label>Email address<input type="email" name="email" required /></label></kit-field>',
  highlight: '<kit-highlight text="Project notes" query="prj"></kit-highlight>',
  slider: '<kit-slider size="md" label="Playback position"></kit-slider>',
  toggle: '<kit-toggle size="md" name="alerts" label="Notifications"></kit-toggle>',
  'suggestion-menu': `<kit-composer>
  <kit-composer-addon><kit-suggestion-menu .items=\${items}></kit-suggestion-menu></kit-composer-addon>
  <kit-composer-box>
    <kit-composer-input></kit-composer-input>
    <kit-composer-toolbar><kit-composer-action></kit-composer-action></kit-composer-toolbar>
  </kit-composer-box>
</kit-composer>`,
  lightbox: `<kit-lightbox aria-label="Gallery">
  <kit-lightbox-trigger src="/lake.jpg" alt="Lake">
    <img src="/lake.jpg" width="80" alt="" />
  </kit-lightbox-trigger>
  <kit-lightbox-trigger src="/flower.mp4" alt="Flower" kind="video">
    Play video
  </kit-lightbox-trigger>
</kit-lightbox>`,
  'segmented-control': `<kit-segmented-control label="View" default-value="list"
  @value-change=\${(e: CustomEvent<string>) => console.log(e.detail)}>
  <kit-segment value="list">List</kit-segment>
  <kit-segment value="grid">Grid</kit-segment>
</kit-segmented-control>`,
  accordion: `<kit-accordion>
  <kit-accordion-item label="Delivery">Allow three business days.</kit-accordion-item>
  <kit-accordion-item label="Returns">Return within 30 days.</kit-accordion-item>
</kit-accordion>`,
  dialog: `<kit-dialog>
  <kit-dialog-trigger>Details</kit-dialog-trigger>
  <kit-dialog-content>
    <kit-dialog-title>Delivery</kit-dialog-title>
    <kit-dialog-description>Allow three business days.</kit-dialog-description>
    <kit-dialog-close>Done</kit-dialog-close>
  </kit-dialog-content>
</kit-dialog>`,
  toolbar: `<kit-toolbar label="Zoom">
  <kit-toolbar-group>
    <button type="button" aria-label="Zoom out">−</button>
    <button type="button">100%</button>
    <button type="button" aria-label="Zoom in">+</button>
  </kit-toolbar-group>
  <kit-toolbar-separator></kit-toolbar-separator>
  <button type="button">Fit</button>
</kit-toolbar>`,
  popover: `<kit-popover>
  <button type="button">Project details</button>
  <kit-popover-content label="Project details">12 files · Updated today</kit-popover-content>
</kit-popover>`,
  tooltip: `<kit-tooltip>
  <button type="button">Save</button>
  <kit-tooltip-content side="top">Save changes</kit-tooltip-content>
</kit-tooltip>`,
  'context-menu': `<kit-context-menu>
  <kit-context-menu-trigger>Right-click or long-press here</kit-context-menu-trigger>
  <kit-menu-content>
    <kit-menu-item @click=\${duplicate}>Duplicate</kit-menu-item>
  </kit-menu-content>
</kit-context-menu>`,
  glass: '<kit-glass>Preview</kit-glass>',
  questionnaire: `<kit-questionnaire .questions=\${questions}
  @answers-submit=\${(e: CustomEvent<Answers>) => save(e.detail)}>
</kit-questionnaire>`,
  kbd: `<kit-kbd .keys=\${["Command", "K"]}></kit-kbd>`,
  badge: '<kit-badge variant="accent">Current</kit-badge>',
  command: `<kit-command .items=\${items}
  @command-select=\${(e: CustomEvent<CommandItem>) => select(e.detail)}>
</kit-command>`,
  crossfade: '<kit-crossfade role="status">${status}</kit-crossfade>',
  table: `<kit-table><table aria-label="Projects">
  <thead><tr><th scope="col">Project</th><th scope="col">Status</th><th scope="col" align="right">Files</th></tr></thead>
  <tbody>
    <tr><td>Atlas</td><td>Active</td><td align="right">128</td></tr>
    <tr><td>Bloom</td><td>In review</td><td align="right">42</td></tr>
    <tr><td>Harbor</td><td>Draft</td><td align="right">9</td></tr>
  </tbody>
</table></kit-table>`,
  shimmer: '<kit-shimmer speed="120">Thinking…</kit-shimmer>',
  tabs: `<kit-tabs variant="underline" default-value="files">
  <kit-tabs-list label="Workspace">
    <kit-tabs-trigger value="files">Files</kit-tabs-trigger>
    <kit-tabs-item>
      <kit-tabs-trigger value="pulls">Pull requests</kit-tabs-trigger>
      <kit-tabs-badge>2</kit-tabs-badge>
      <kit-tabs-preview>Two open pull requests</kit-tabs-preview>
    </kit-tabs-item>
  </kit-tabs-list>
  <kit-tabs-content value="files">Project files</kit-tabs-content>
  <kit-tabs-content value="pulls">Open pull requests</kit-tabs-content>
</kit-tabs>`,
  'selection-group': `<kit-selection-group>
  <p>Select a passage to add it to your conversation.</p>
  <kit-selection-toolbar side="top" align="center">
    <kit-selection-action @selection-action=\${(e: CustomEvent<string>) => addToChat(e.detail)}>
      Add to chat
    </kit-selection-action>
    <kit-selection-action @selection-action=\${(e: CustomEvent<string>) => addToSideChat(e.detail)}>
      Add to side chat
    </kit-selection-action>
  </kit-selection-toolbar>
</kit-selection-group>`,
  'turn-trail': `<div style="position: relative">
  <div id="chat" style="overflow: auto; height: 320px">
    <div data-turn-id="intro">Plan the release</div>
    <div data-turn-id="notes">Write the changelog</div>
  </div>
  <kit-turn-trail viewport-id="chat" side="left" align="center"
    @turn-select=\${(e: CustomEvent<string>) => jumpToTurn(e.detail)}>
    <kit-turn-segment value="intro" label="Turn 1">Plan the release</kit-turn-segment>
    <kit-turn-segment value="notes" label="Turn 2">Write the changelog</kit-turn-segment>
  </kit-turn-trail>
</div>`,
  truncate:
    '<kit-truncate variant="ellipsis" position="middle">~/Code/web/kit/packages/react/components/truncate/truncate.tsx</kit-truncate>',
  button: '<kit-button variant="outline" size="md">Send</kit-button>',
  menu: `<kit-menu>
  <kit-menu-trigger size="sm" variant="outline">Actions</kit-menu-trigger>
  <kit-menu-content>
    <kit-menu-item @click=\${copy}>Copy</kit-menu-item>
    <kit-menu-item intent="destructive">Delete</kit-menu-item>
  </kit-menu-content>
</kit-menu>`,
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
  if (name === 'suggestion-menu')
    return (
      usageHeader(name) +
      `
import { Composer } from "@/components/composer/composer"

const items = [
  { trigger: "@", id: "brief", value: "Brief", label: "Project brief", group: "Files" },
  { trigger: "/", id: "plan", value: "/plan", label: "/plan", group: "Commands" },
  { trigger: "$", id: "review", value: "$review", label: "$review", group: "Skills" }
]`
    )
  return otherHeader(name)
}
function otherHeader(name: Primitive) {
  if (name === 'crossfade') return usageHeader(name) + '\n\nconst status = "Saved"'
  return (
    exampleHeader(name) +
    (name === 'context-menu' ? '\n\nfunction duplicate() { console.log("Duplicate") }' : '')
  )
}
export function primitiveExample(name: Primitive, fw: Framework) {
  if (name === 'queue') return queueExamples[fw.id as keyof typeof queueExamples]
  return standardExample(name, fw)
}
function standardExample(name: Exclude<Primitive, 'queue'>, fw: Framework) {
  const header = primitiveHeader(name)
  if (fw.id === 'svelte') return svelteExample(name, header)
  if (fw.id === 'lit') return [litHeader(name, header), 'export const example = html`\n' + lit[name] + '\n`']
  return templateExample(fw, header, examples[name])
}

function litHeader(name: Primitive, header: string) {
  const path = `"@/components/${name}/${name}"`
  const setup = header.replace(/^[^\n]*/, '').replace('import { Composer } from', 'import')
  const lines = ['import { html } from "lit"', 'import ' + path]
  if (name === 'command') lines.push('import type { CommandItem } from ' + path)
  if (name === 'menu') lines.push('\nfunction copy() { return navigator.clipboard.writeText("Hello") }')
  return lines.join('\n') + setup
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

function svelteExample(name: Exclude<Primitive, 'queue'>, header: string) {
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
    .replace('onReorder={reorder}', '@reorder="reorder"')
    .replace('questions={questions} onSubmit={save}', ':questions="questions" :on-submit="save"')
    .replace('items={items} onSelect={select}', ':items="items" @select="select"')
    .replace('items={items}', ':items="items"')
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
